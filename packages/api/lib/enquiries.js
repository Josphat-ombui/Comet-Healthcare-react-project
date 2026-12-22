// Private routing for website messages.
//
// An inquiry belongs to exactly one inbox. Only that inbox's holder can open
// it, unless an administrator was given the oversight permission by name, and
// each use of that permission is written to the audit log.

import { DEFAULT_TOPIC, resolveTopic, topicLabel } from '../../shared/src/enquiries.js'
import { PRIORITY, SAFETY_TOPIC, fatalDeadline, priorityOf, reportSections } from '../../shared/src/safety.js'
import { hasPermission } from '../../shared/src/permissions.js'
import { recordRequestAudit } from './audit.js'
import { inquiryDeliveries, safetyDeliveries, deliver } from './email-queue.js'
import { db, inScopedTransaction } from './tenant.js'
import { HttpError, isUniqueViolation, randomCode } from './util.js'

const OVERSIGHT = 'messaging.oversight.read'
const MAX_PER_ADDRESS_PER_HOUR = 5

/** An inbox that may be offered to visitors. */
export const LIVE_INBOX = { receivesEnquiries: true, isActive: true, deletedAt: null, email: { not: null } }

export const hasOversight = (req) => hasPermission(req.auth?.roles || [], OVERSIGHT)

const person = (inbox) => (inbox ? { code: inbox.code, name: inbox.name, title: inbox.description || null } : null)
const PERSON = { id: true, code: true, name: true, description: true }

// ------------------------------------------------------------------- routing

/** Who receives each topic, and who can be written to by name. */
export async function listRecipients(topics) {
  const [inboxes, rules] = await Promise.all([
    db.inbox.findMany({ where: LIVE_INBOX, orderBy: { name: 'asc' }, select: { ...PERSON, isDefault: true } }),
    db.routingRule.findMany({ where: { matchType: 'FORM_TYPE', isEnabled: true }, select: { matchValue: true, targetInboxId: true } }),
  ])
  const fallback = inboxes.find((inbox) => inbox.isDefault)
  // Safety reports never fall back to another inbox.
  const ownerOf = (code) => {
    const rule = code === DEFAULT_TOPIC ? null : rules.find((item) => item.matchValue === code)
    return inboxes.find((inbox) => inbox.id === rule?.targetInboxId) || (code === SAFETY_TOPIC.code ? null : fallback)
  }
  return {
    topics: topics.map(({ code, label }) => ({ code, label, recipient: person(ownerOf(code)) })),
    people: inboxes.map(person),
  }
}

/** The one inbox for a new message. A named person is never swapped for another. */
async function chooseInbox(topic, recipient) {
  if (recipient) {
    const named = await db.inbox.findFirst({ where: { ...LIVE_INBOX, code: recipient }, select: PERSON })
    if (!named) throw new HttpError(409, 'This person cannot receive messages at the moment. Please choose a topic instead.')
    return named
  }
  if (topic !== DEFAULT_TOPIC) {
    const rule = await db.routingRule.findFirst({
      where: { matchType: 'FORM_TYPE', matchValue: topic, isEnabled: true, targetInbox: LIVE_INBOX },
      select: { targetInbox: { select: PERSON } },
    })
    if (rule) return rule.targetInbox
  }
  const fallback = await db.inbox.findFirst({ where: { ...LIVE_INBOX, isDefault: true }, select: PERSON })
  if (!fallback) throw new HttpError(503, 'Messages cannot be received at the moment. Please call or email us instead.')
  return fallback
}

const receipt = (inquiry) => ({
  id: inquiry.id,
  reference: inquiry.reference,
  status: inquiry.status,
  recipient: person(inquiry.inbox),
})

export async function submitInquiry(body, userId) {
  const include = { inbox: { select: PERSON } }
  const findEarlier = () => db.inquiry.findUnique({ where: { submissionKey: body.submissionKey }, include })
  if (body.submissionKey) {
    const earlier = await findEarlier()
    if (earlier) return receipt(earlier)
  }

  const email = body.email.toLowerCase()
  const recent = await db.inquiry.count({ where: { email, createdAt: { gt: new Date(Date.now() - 3_600_000) } } })
  if (recent >= MAX_PER_ADDRESS_PER_HOUR) {
    throw new HttpError(429, 'We already have several messages from this address. Please try again in an hour.')
  }

  const topic = resolveTopic(body.topic, body.kind)
  const inbox = await chooseInbox(topic.code, body.recipient)
  let inquiry
  try {
    inquiry = await db.inquiry.create({
      data: {
        reference: `ENQ-${randomCode(8)}`,
        submissionKey: body.submissionKey || null,
        userId,
        kind: topic.kind,
        topic: topic.code,
        name: body.name,
        company: body.company || null,
        email,
        phone: body.phone || null,
        subject: body.subject || null,
        message: body.message,
        inboxId: inbox.id,
        // Saved in the same write, so a stored message always has its emails queued.
        emails: { create: inquiryDeliveries(inbox.id) },
      },
      include: { ...include, emails: { select: { id: true, kind: true } } },
    })
  } catch (error) {
    // A double click: the other request saved it first.
    const earlier = isUniqueViolation(error) && body.submissionKey ? await findEarlier() : null
    if (earlier) return receipt(earlier)
    throw error
  }
  const sent = await deliver(inquiry.emails.map((row) => row.id))
  return { ...receipt(inquiry), emailed: inquiry.emails.some((row) => row.kind === 'INQUIRY_VISITOR' && sent.has(row.id)) }
}

// ------------------------------------------------------------ safety reports

const safetyInbox = () => db.routingRule.findFirst({
  where: { matchType: 'FORM_TYPE', matchValue: SAFETY_TOPIC.code, isEnabled: true, targetInbox: LIVE_INBOX },
  select: { targetInboxId: true },
})

/** Whether somebody has confirmed the address that receives safety reports. */
export const safetyReportsOpen = async () => Boolean(await safetyInbox())

/**
 * Save a side effect or product problem for the pharmacovigilance inbox. It has
 * no fallback: if that inbox is missing the sender is told, not someone else.
 */
export async function submitSafetyReport({ submissionKey, name, email, phone, organisation, ...details }, userId) {
  const select = { id: true, reference: true, priority: true, emails: { select: { id: true, kind: true, status: true } } }
  const findEarlier = () => db.inquiry.findUnique({ where: { submissionKey }, select })
  const answer = (saved, sent = new Set()) => {
    const went = (kind) => saved.emails.some((row) => row.kind === kind && (row.status === 'SENT' || sent.has(row.id)))
    return { reference: saved.reference, priority: saved.priority, notified: went('INQUIRY_STAFF'), emailed: went('INQUIRY_VISITOR') }
  }
  const earlier = submissionKey ? await findEarlier() : null
  if (earlier) return answer(earlier)

  const rule = await safetyInbox()
  if (!rule) throw new HttpError(409, 'Your report was not sent, because this form is closed at the moment. Please call or email us instead.')

  const report = { ...details, consentAt: new Date().toISOString() }
  let saved
  try {
    saved = await db.inquiry.create({
      data: {
        reference: `SAF-${randomCode(8)}`,
        submissionKey: submissionKey || null,
        userId,
        kind: SAFETY_TOPIC.kind,
        topic: SAFETY_TOPIC.code,
        name,
        company: organisation || null,
        email: email?.toLowerCase() || null,
        phone: phone || null,
        subject: report.productName,
        message: report.eventDescription || report.problemDescription,
        priority: priorityOf(report),
        report,
        inboxId: rule.targetInboxId,
        emails: { create: safetyDeliveries(rule.targetInboxId, email) },
      },
      select,
    })
  } catch (error) {
    const first = isUniqueViolation(error) && submissionKey ? await findEarlier() : null
    if (first) return answer(first)
    throw error
  }
  return answer(saved, await deliver(saved.emails.map((row) => row.id)))
}

// -------------------------------------------------------------------- access

/** Inboxes this account holds. */
export function heldInboxes(userId) {
  return db.inbox.findMany({
    where: { ownerUserId: userId, receivesEnquiries: true, deletedAt: null },
    orderBy: { name: 'asc' },
    select: { ...PERSON, historyFrom: true, providerId: true },
  })
}

/** Messages the holder of these inboxes may read. No inbox means no messages. */
const readableWhere = (inboxes) => ({
  deletedAt: null,
  OR: inboxes.map((inbox) => ({
    inboxId: inbox.id,
    ...(inbox.historyFrom ? { assignedAt: { gte: inbox.historyFrom } } : {}),
  })),
})

const DETAIL = {
  inbox: { select: PERSON },
  transfers: {
    orderBy: { createdAt: 'asc' },
    include: {
      fromInbox: { select: { name: true } },
      toInbox: { select: { name: true } },
      movedBy: { select: { firstName: true, lastName: true } },
    },
  },
}

function toDetail(inquiry) {
  return {
    id: inquiry.id,
    reference: inquiry.reference,
    topic: topicLabel(inquiry.topic),
    status: inquiry.status,
    createdAt: inquiry.createdAt,
    recipient: person(inquiry.inbox),
    name: inquiry.name,
    company: inquiry.company,
    email: inquiry.email,
    phone: inquiry.phone,
    subject: inquiry.subject,
    message: inquiry.message,
    ...(inquiry.report ? {
      safety: {
        priority: inquiry.priority,
        reportBy: inquiry.priority === PRIORITY.FATAL ? fatalDeadline(inquiry.createdAt) : null,
        sections: reportSections(inquiry.report),
      },
    } : {}),
    transfers: inquiry.transfers.map((move) => ({
      id: move.id,
      from: move.fromInbox?.name || null,
      to: move.toInbox.name,
      by: move.movedBy ? `${move.movedBy.firstName} ${move.movedBy.lastName}` : null,
      at: move.createdAt,
    })),
  }
}

export async function listAssigned(userId, { status, q } = {}) {
  const inboxes = await heldInboxes(userId)
  if (!inboxes.length) return { inboxes: [], items: [], colleagues: [] }
  const text = q?.trim()
  const [items, colleagues] = await Promise.all([
    db.inquiry.findMany({
      where: {
        AND: [
          readableWhere(inboxes),
          status ? { status } : {},
          text ? { OR: ['reference', 'name', 'email', 'company', 'subject'].map((field) => ({ [field]: { contains: text, mode: 'insensitive' } })) } : {},
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: DETAIL,
    }),
    db.inbox.findMany({ where: LIVE_INBOX, orderBy: { name: 'asc' }, select: PERSON }),
  ])
  return { inboxes: inboxes.map(person), items: items.map(toDetail), colleagues: colleagues.map(person) }
}

/**
 * Load one inquiry for a named action. Anyone else gets 404, so the reference
 * alone never confirms that a message exists.
 */
async function openInquiry(req, id, action) {
  const inboxes = await heldInboxes(req.auth.userId)
  if (inboxes.length) {
    const own = await db.inquiry.findFirst({ where: { AND: [{ id }, readableWhere(inboxes)] }, include: DETAIL })
    if (own) return own
  }
  const other = hasOversight(req) ? await db.inquiry.findFirst({ where: { id, deletedAt: null }, include: DETAIL }) : null
  if (!other) throw new HttpError(404, 'Message not found')
  // Logged before anything is returned: if the log fails, nothing is shown.
  await recordRequestAudit(req, {
    action: `INQUIRY_OVERSIGHT_${action}`,
    resourceType: 'Inquiry',
    resourceId: other.id,
    metadata: { reference: other.reference, inboxId: other.inboxId },
  })
  return other
}

export async function getInquiry(req, id) {
  return toDetail(await openInquiry(req, id, 'OPENED'))
}

export async function setInquiryStatus(req, id, status) {
  const inquiry = await openInquiry(req, id, 'STATUS_CHANGED')
  return toDetail(await db.inquiry.update({ where: { id: inquiry.id }, data: { status }, include: DETAIL }))
}

/** Pass a message to a colleague. The previous holder can no longer open it. */
export async function transferInquiry(req, id, recipient) {
  const inquiry = await openInquiry(req, id, 'TRANSFERRED')
  if (inquiry.topic === SAFETY_TOPIC.code) throw new HttpError(409, 'Safety reports stay with pharmacovigilance and cannot be passed on')
  const target = await db.inbox.findFirst({ where: { ...LIVE_INBOX, code: recipient }, select: PERSON })
  if (!target) throw new HttpError(422, 'Choose a colleague who can receive messages')
  if (target.id === inquiry.inboxId) throw new HttpError(409, `${target.name} already has this message`)

  const deliveryId = await inScopedTransaction(async (tx) => {
    const moved = await tx.inquiry.updateMany({
      where: { id: inquiry.id, inboxId: inquiry.inboxId },
      data: { inboxId: target.id, assignedAt: new Date(), status: 'NEW' },
    })
    if (!moved.count) throw new HttpError(409, 'This message was just passed on by someone else')
    await tx.inquiryTransfer.create({
      data: { inquiryId: inquiry.id, fromInboxId: inquiry.inboxId, toInboxId: target.id, movedById: req.auth.userId },
    })
    const delivery = await tx.emailDelivery.create({
      data: { kind: 'INQUIRY_STAFF', inquiryId: inquiry.id, inboxId: target.id },
      select: { id: true },
    })
    return delivery.id
  })
  await recordRequestAudit(req, {
    action: 'INQUIRY_TRANSFERRED',
    resourceType: 'Inquiry',
    resourceId: inquiry.id,
    metadata: { reference: inquiry.reference, fromInboxId: inquiry.inboxId, toInboxId: target.id },
  })
  await deliver([deliveryId])
  return { reference: inquiry.reference, recipient: person(target) }
}

/** Every message for administrators: where it is, never who wrote it or what it says. */
export async function listForAdmin({ status, q } = {}) {
  const items = await db.inquiry.findMany({
    where: {
      deletedAt: null,
      ...(status ? { status } : {}),
      // Only the reference is searchable, otherwise a search would reveal senders.
      ...(q?.trim() ? { reference: { contains: q.trim(), mode: 'insensitive' } } : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
    select: {
      id: true,
      reference: true,
      topic: true,
      status: true,
      createdAt: true,
      inbox: { select: PERSON },
      emails: { orderBy: { createdAt: 'asc' }, select: { id: true, kind: true, status: true, attempts: true, lastError: true, sentAt: true } },
      _count: { select: { transfers: true } },
    },
  })
  return items.map(({ inbox, emails, _count, ...item }) => ({
    ...item,
    topic: topicLabel(item.topic),
    recipient: person(inbox),
    transfers: _count.transfers,
    emails,
  }))
}
