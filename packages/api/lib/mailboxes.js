// Administration of private inboxes. An address only takes effect once a code
// sent to it is entered, and a portal account is only linked by an invitation
// sent to the confirmed address. An administrator can therefore configure an
// inbox but cannot open it.

import crypto from 'node:crypto'
import { DEFAULT_TOPIC, ENQUIRY_TOPICS } from '../../shared/src/enquiries.js'
import { SAFETY_TOPIC } from '../../shared/src/safety.js'
import { OVERSIGHT_ROLE } from '../../shared/src/permissions.js'
import { recordRequestAudit } from './audit.js'
import { createResetToken, hashPassword, sha256 } from './auth.js'
import { config } from './config.js'
import { LIVE_INBOX, listRecipients } from './enquiries.js'
import { mailConfigured, trySendMail } from './mailer.js'
import { db, inScopedTransaction } from './tenant.js'
import { HttpError, isUniqueViolation, randomCode, slugify } from './util.js'

// Topics an administrator can give to an inbox.
const ROUTED_TOPICS = [...ENQUIRY_TOPICS, SAFETY_TOPIC]

const CODE_TTL = 30 * 60_000
const MAX_CODE_ATTEMPTS = 5
const INVITE_TTL = 3 * 24 * 60 * 60_000

const FIELDS = {
  id: true, code: true, name: true, description: true, email: true, emailConfirmedAt: true, pendingEmail: true,
  isDefault: true, isActive: true, providerId: true, ownerUserId: true, historyFrom: true,
  owner: { select: { id: true, status: true, email: true } },
}

const audit = (req, action, inbox, metadata = {}) => recordRequestAudit(req, {
  action, resourceType: 'Inbox', resourceId: inbox.id, metadata: { inbox: inbox.code, ...metadata },
})

async function findMailbox(id) {
  const inbox = await db.inbox.findFirst({ where: { id, receivesEnquiries: true, deletedAt: null }, select: FIELDS })
  if (!inbox) throw new HttpError(404, 'Inbox not found')
  return inbox
}

function requireMail() {
  if (!mailConfigured()) {
    throw new HttpError(409, 'Email sending is not set up yet, so the address cannot be confirmed.')
  }
}

export async function listMailboxes() {
  const [inboxes, rules, waiting, routing] = await Promise.all([
    db.inbox.findMany({ where: { receivesEnquiries: true, deletedAt: null }, orderBy: { name: 'asc' }, select: FIELDS }),
    db.routingRule.findMany({ where: { matchType: 'FORM_TYPE', isEnabled: true }, select: { matchValue: true, targetInboxId: true } }),
    db.inquiry.groupBy({ by: ['inboxId'], where: { status: 'NEW', deletedAt: null }, _count: { _all: true } }),
    listRecipients(ROUTED_TOPICS),
  ])
  return {
    emailReady: mailConfigured(),
    mailboxes: inboxes.map((inbox) => ({
      id: inbox.id,
      code: inbox.code,
      name: inbox.name,
      title: inbox.description,
      email: inbox.email,
      pendingEmail: inbox.pendingEmail,
      isDefault: inbox.isDefault,
      isActive: inbox.isActive,
      topics: rules.filter((rule) => rule.targetInboxId === inbox.id).map((rule) => rule.matchValue),
      newMessages: waiting.find((row) => row.inboxId === inbox.id)?._count._all || 0,
      portalAccess: !inbox.owner ? 'NONE' : inbox.owner.status === 'ACTIVE' ? 'ACTIVE' : 'INVITED',
    })),
    topics: routing.topics,
  }
}

/** Send a code to the new address. The current address stays in use until it is entered. */
async function startConfirmation(req, inbox, email) {
  requireMail()
  const address = email.toLowerCase()
  const taken = await db.inbox.findFirst({
    where: { receivesEnquiries: true, deletedAt: null, id: { not: inbox.id }, email: { equals: address, mode: 'insensitive' } },
    select: { id: true },
  })
  if (taken) throw new HttpError(409, 'Another inbox already uses this address')
  const code = randomCode(8)
  await db.inbox.update({
    where: { id: inbox.id },
    data: { pendingEmail: address, emailCodeHash: sha256(code), emailCodeExpiresAt: new Date(Date.now() + CODE_TTL), emailCodeAttempts: 0 },
  })
  await audit(req, 'INBOX_ADDRESS_REQUESTED', inbox, { address })
  const sent = await trySendMail({
    to: address,
    subject: 'Confirm this address for Comet Healthcare messages',
    text: `This address was chosen to receive website messages for ${inbox.name}.\n\nConfirmation code: ${code}\n\nGive it to your administrator only if you expect these messages. It works for 30 minutes.`,
  })
  if (!sent) throw new HttpError(502, 'The confirmation email could not be sent. Check the address and try again.')
}

export async function createMailbox(req, body) {
  requireMail()
  const code = `${slugify(body.name) || 'inbox'}-${randomCode(4).toLowerCase()}`
  const inbox = await db.inbox.create({
    data: {
      kind: 'PERSONAL', code, name: body.name, description: body.title || null, internalAddress: `${code}@internal`,
      classification: 'CONFIDENTIAL', receivesEnquiries: true,
    },
    select: FIELDS,
  })
  await audit(req, 'INBOX_CREATED', inbox)
  await startConfirmation(req, inbox, body.email)
  return listMailboxes()
}

export async function updateMailbox(req, id, body) {
  const inbox = await findMailbox(id)
  if (body.isActive === false) {
    const owns = await db.routingRule.count({ where: { matchType: 'FORM_TYPE', targetInboxId: id } })
    if (inbox.isDefault || owns) throw new HttpError(409, 'Give its topics to another inbox first')
  }
  const data = {
    ...(body.name ? { name: body.name } : {}),
    ...(body.title !== undefined ? { description: body.title || null } : {}),
    ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
  }
  if (Object.keys(data).length) {
    await db.inbox.update({ where: { id }, data })
    await audit(req, 'INBOX_UPDATED', inbox, data)
  }
  if (body.email && body.email.toLowerCase() !== inbox.email?.toLowerCase()) await startConfirmation(req, inbox, body.email)
  return listMailboxes()
}

export async function confirmMailbox(req, id, code) {
  const inbox = await findMailbox(id)
  if (!inbox.pendingEmail) throw new HttpError(409, 'There is no new address to confirm')
  // Counted before checking, so parallel guesses cannot exceed the limit.
  const attempt = await db.inbox.updateMany({
    where: { id, emailCodeAttempts: { lt: MAX_CODE_ATTEMPTS }, emailCodeExpiresAt: { gt: new Date() } },
    data: { emailCodeAttempts: { increment: 1 } },
  })
  if (!attempt.count) throw new HttpError(410, 'This code has expired. Save the address again to get a new one.')

  const now = new Date()
  try {
    const confirmed = await db.inbox.updateMany({
      where: { id, pendingEmail: inbox.pendingEmail, emailCodeHash: sha256(code.trim().toUpperCase()) },
      data: {
        email: inbox.pendingEmail, emailConfirmedAt: now,
        pendingEmail: null, emailCodeHash: null, emailCodeExpiresAt: null, emailCodeAttempts: 0,
        // A new address can mean a new person: unlink the old account and keep
        // everything received so far out of the new holder's reach.
        ...(inbox.email ? { ownerUserId: null, historyFrom: now } : {}),
      },
    })
    if (!confirmed.count) throw new HttpError(400, 'That code is not correct')
  } catch (error) {
    if (isUniqueViolation(error)) throw new HttpError(409, 'Another inbox already uses this address')
    throw error
  }
  await audit(req, 'INBOX_ADDRESS_CONFIRMED', inbox, { from: inbox.email, to: inbox.pendingEmail })
  return listMailboxes()
}

/** Invite the holder to the portal. The link goes to the inbox's address, never to the administrator. */
export async function inviteHolder(req, id) {
  const inbox = await findMailbox(id)
  if (!inbox.email) throw new HttpError(409, 'Confirm an email address first')
  requireMail()
  const [firstName, ...rest] = inbox.name.replace(/^(dr|mr|mrs|ms|eng|prof)\.?\s+/i, '').split(' ')
  const existing = await db.user.findFirst({ where: { email: inbox.email.toLowerCase() } })
  if (existing && ['DISABLED', 'SUSPENDED'].includes(existing.status)) throw new HttpError(409, 'The account with this address is disabled')

  // The link is the proof: whatever account already uses this address, its old
  // password and sessions stop working until the mailbox's holder opens it.
  const isStaff = Boolean(existing) && existing.role !== 'PATIENT'
  const { raw, hash } = createResetToken()
  const account = {
    role: isStaff ? existing.role : 'STAFF',
    status: 'INVITED',
    passwordHash: await hashPassword(crypto.randomUUID()),
    passwordChangedAt: new Date(),
    resetTokenHash: hash,
    resetTokenExp: new Date(Date.now() + INVITE_TTL),
  }
  const userId = await inScopedTransaction(async (tx) => {
    const user = existing
      ? await tx.user.update({ where: { id: existing.id }, data: account })
      : await tx.user.create({ data: { ...account, email: inbox.email.toLowerCase(), firstName, lastName: rest.join(' ') || inbox.name } })
    await tx.session.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } })
    // Anyone can register a client account with any address, so drop its sign-in device too.
    if (!isStaff) {
      await tx.mfaCredential.deleteMany({ where: { userId: user.id } })
      await tx.user.update({ where: { id: user.id }, data: { mfaEnabled: false } })
    }
    await tx.inbox.update({ where: { id }, data: { ownerUserId: user.id } })
    return user.id
  })
  await audit(req, 'INBOX_HOLDER_INVITED', inbox, { userId })
  const sent = await trySendMail({
    to: inbox.email,
    subject: 'Open your private Comet Healthcare inbox',
    text: `Hello ${inbox.name},\n\nMessages sent to you on the Comet Healthcare website are kept in a private inbox that only you can open.\n\nChoose a password to open it (this link works for 3 days):\n\n${config.appUrl}/reset-password?token=${raw}\n`,
  })
  if (!sent) throw new HttpError(502, 'The invitation could not be sent. Please try again.')
  return listMailboxes()
}

/** Choose the owner of a topic. 'general' sets the default inbox. */
export async function setTopicOwner(req, topic, mailboxId) {
  if (!ROUTED_TOPICS.some((item) => item.code === topic)) throw new HttpError(404, 'Topic not found')
  const inbox = await db.inbox.findFirst({ where: { ...LIVE_INBOX, id: mailboxId }, select: { id: true, code: true } })
  if (!inbox) throw new HttpError(422, 'Choose an active inbox with a confirmed address')
  await inScopedTransaction(async (tx) => {
    if (topic === DEFAULT_TOPIC) {
      await tx.inbox.updateMany({ where: { isDefault: true }, data: { isDefault: false } })
      await tx.inbox.update({ where: { id: inbox.id }, data: { isDefault: true } })
      return
    }
    const changed = await tx.routingRule.updateMany({ where: { matchType: 'FORM_TYPE', matchValue: topic }, data: { targetInboxId: inbox.id, isEnabled: true } })
    if (!changed.count) {
      await tx.routingRule.create({ data: { name: `Website topic: ${topic}`, matchType: 'FORM_TYPE', matchValue: topic, targetInboxId: inbox.id } })
    }
  })
  await audit(req, 'INBOX_TOPIC_ASSIGNED', inbox, { topic })
  return listMailboxes()
}

// ----------------------------------------------------------------- oversight

const oversightGrant = { role: { code: OVERSIGHT_ROLE } }

/** Administrators, and whether each may open other people's messages. */
export async function listOversight() {
  const users = await db.user.findMany({
    where: { status: 'ACTIVE', role: { in: ['ADMIN', 'COMPLIANCE'] } },
    orderBy: { lastName: 'asc' },
    select: { id: true, firstName: true, lastName: true, email: true, userRoles: { where: oversightGrant, select: { id: true } } },
  })
  return users.map(({ userRoles, ...user }) => ({ ...user, granted: userRoles.length > 0 }))
}

export async function setOversight(req, userId, granted) {
  const user = (await listOversight()).find((item) => item.id === userId)
  if (!user) throw new HttpError(404, 'Administrator not found')
  if (user.granted !== granted) {
    if (granted) {
      const role = await db.accessRole.findFirst({ where: { code: OVERSIGHT_ROLE }, select: { id: true } })
      if (!role) throw new HttpError(503, 'This permission is not available yet')
      await db.userRole.create({ data: { userId, roleId: role.id, grantedBy: req.auth.userId } })
    } else {
      await db.userRole.deleteMany({ where: { userId, ...oversightGrant } })
    }
    await recordRequestAudit(req, {
      action: granted ? 'MESSAGE_OVERSIGHT_GRANTED' : 'MESSAGE_OVERSIGHT_REMOVED',
      resourceType: 'User',
      resourceId: userId,
      metadata: {},
    })
  }
  return listOversight()
}
