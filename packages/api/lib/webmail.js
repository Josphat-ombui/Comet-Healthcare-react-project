// Staff email. Each person opens their own mailbox at the mail provider, over
// IMAP to read and SMTP to send. Nothing is copied here: the provider keeps the
// mail, so phones and other mail apps show the same thing.
//
// The mailbox address always comes from the signed-in account, never from the
// request, so nobody can open a mailbox that is not theirs.

import { randomUUID } from 'node:crypto'
import { ImapFlow } from 'imapflow'
import nodemailer from 'nodemailer'
import MailComposer from 'nodemailer/lib/mail-composer'
import { config } from './config.js'
import { decryptBuffer, decryptString, encryptBuffer, encryptString } from './crypto.js'
import { db } from './tenant.js'
import { HttpError } from './util.js'

export const PAGE_SIZE = 25
export const MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024
const MAX_TEXT_BYTES = 1024 * 1024
const UPLOAD_MAX_AGE = 24 * 3_600_000

/** Folders with a fixed meaning, in the order people expect them. */
const SPECIAL = [
  ['\\Inbox', 'inbox', 'Inbox'],
  ['\\Drafts', 'drafts', 'Drafts'],
  ['\\Sent', 'sent', 'Sent'],
  ['\\Archive', 'archive', 'Archive'],
  ['\\Junk', 'junk', 'Spam'],
  ['\\Trash', 'trash', 'Trash'],
]

export const webmailConfigured = () => Boolean(config.mailbox.host && config.smtp.host)

/** Why the mail server refused something, for the log: its answer, never any mail. */
const reason = (error) => [error.code || error.name, error.responseStatus, error.serverResponseCode, error.responseText?.slice(0, 200)].filter(Boolean).join(' ')

// ------------------------------------------------------------------- account

async function readAccount(userId) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { email: true, firstName: true, lastName: true, mailAccount: true },
  })
  const address = user.email.toLowerCase()
  const saved = user.mailAccount?.address === address ? user.mailAccount : null
  return { address, saved, name: saved?.displayName || `${user.firstName} ${user.lastName}`.trim(), signature: saved?.signature || '' }
}

/** The saved password, or null when it was encrypted with a key this website no longer has. */
function openPassword(saved) {
  try {
    return decryptString(saved.passwordEncrypted)
  } catch {
    return null
  }
}

export async function describeAccount(userId) {
  const { address, saved, name, signature } = await readAccount(userId)
  const connected = Boolean(saved) && openPassword(saved) !== null
  const inboxes = await db.inbox.findMany({
    where: { kind: 'PERSONAL', receivesEnquiries: true, isActive: true, deletedAt: null, email: { not: null } },
    orderBy: { name: 'asc' },
    select: { name: true, description: true, email: true },
  })
  return {
    available: webmailConfigured(),
    connected,
    // The saved password stays as it is until the person enters it again.
    reconnect: Boolean(saved) && !connected,
    address,
    name,
    signature,
    maxAttachmentBytes: MAX_ATTACHMENT_BYTES,
    colleagues: inboxes
      .filter((inbox) => inbox.email.toLowerCase() !== address)
      .map((inbox) => ({ name: inbox.name, title: inbox.description, address: inbox.email })),
  }
}

function imapClient(address, password) {
  const secure = config.mailbox.port === 993
  return new ImapFlow({
    host: config.mailbox.host,
    port: config.mailbox.port,
    secure,
    // Never send a mailbox password over an unencrypted connection.
    ...(config.isProd && !secure ? { doSTARTTLS: true } : {}),
    auth: { user: address, pass: password },
    logger: false,
    disableAutoIdle: true,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 25_000,
  })
}

function smtpTransport(address, password) {
  return nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port === 465,
    requireTLS: config.isProd && config.smtp.port !== 465,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 25_000,
    auth: { user: address, pass: password },
  })
}

async function openMailbox(address, password) {
  const client = imapClient(address, password)
  // Without a listener, a dropped connection would stop the whole server.
  client.on('error', () => {})
  try {
    await client.connect()
    return client
  } catch (error) {
    client.close()
    if (error.authenticationFailed) throw new HttpError(409, 'The mail server did not accept this password.', { refused: true })
    console.error('Mailbox connection failed:', reason(error))
    throw new HttpError(503, 'The mail server is not answering. Please try again in a moment.')
  }
}

/** Check the password with the mail server, then keep it encrypted. */
export async function connectAccount(userId, password) {
  if (!webmailConfigured()) throw new HttpError(409, 'Email is not set up on this website yet.')
  const { address, name } = await readAccount(userId)
  const client = await openMailbox(address, password)
  await client.logout().catch(() => {})
  try {
    await smtpTransport(address, password).verify()
  } catch (error) {
    console.error('Mailbox sending check failed:', error.code || error.name)
    throw new HttpError(503, 'Your mailbox opened, but the server for sending did not accept the sign-in. Please try again in a moment.')
  }
  const data = { address, passwordEncrypted: encryptString(password), displayName: name }
  await db.mailAccount.upsert({ where: { userId }, create: { userId, ...data }, update: data })
}

export const disconnectAccount = (userId) => db.mailAccount.deleteMany({ where: { userId } })

export async function updateSettings(userId, { name, signature }) {
  const changed = await db.mailAccount.updateMany({ where: { userId }, data: { displayName: name, signature } })
  if (!changed.count) throw new HttpError(409, 'Connect your mailbox first')
}

/** Run `work` with the signed-in person's own mailbox open. */
async function withMailbox(userId, work) {
  const { address, saved, name } = await readAccount(userId)
  if (!saved) throw new HttpError(409, 'Connect your mailbox first')
  const password = openPassword(saved)
  if (password === null) throw new HttpError(409, 'Your saved mailbox password can no longer be opened. Please enter it again.')
  let client
  try {
    client = await openMailbox(address, password)
  } catch (error) {
    if (!error.refused) throw error
    // The password was changed at the provider. Forget it, so that repeated
    // sign-ins with it do not lock the mailbox.
    await db.mailAccount.updateMany({ where: { userId, passwordEncrypted: saved.passwordEncrypted }, data: { passwordEncrypted: '', address: '' } })
    throw new HttpError(409, 'Your mailbox password has changed. Please connect your mailbox again.')
  }
  try {
    return await work(client, { address, name, password })
  } catch (error) {
    if (error instanceof HttpError) throw error
    console.error('Mailbox request failed:', reason(error))
    throw new HttpError(503, 'The mail server did not finish this. Please try again.')
  } finally {
    await client.logout().catch(() => client.close())
  }
}

// ------------------------------------------------------------------- folders

async function readFolders(client, withCounts = false) {
  const list = await client.list(withCounts ? { statusQuery: { unseen: true, messages: true } } : undefined)
  const known = (folder) => SPECIAL.findIndex(([use]) => use === folder.specialUse)
  return list
    .filter((folder) => !folder.flags?.has('\\Noselect') && !folder.flags?.has('\\NonExistent'))
    .map((folder) => {
      const special = SPECIAL[known(folder)]
      return {
        path: folder.path,
        role: special?.[1] || null,
        name: special?.[2] || folder.name,
        order: special ? known(folder) : SPECIAL.length,
        unread: folder.status?.unseen || 0,
        total: folder.status?.messages || 0,
      }
    })
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
    .map(({ order: _order, ...folder }) => folder)
}

/** The folder with this role, created if the mailbox does not have one yet. */
async function folderFor(client, folders, role) {
  const found = folders.find((folder) => folder.role === role)
  if (found) return found.path
  const [, , name] = SPECIAL.find(([, code]) => code === role)
  const { path } = await client.mailboxCreate([name])
  return path
}

async function inFolder(client, path, work) {
  let lock
  try {
    lock = await client.getMailboxLock(path)
  } catch (error) {
    if (error.mailboxMissing || error.responseStatus === 'NO') throw new HttpError(404, 'This folder no longer exists')
    throw error
  }
  try {
    return await work(client.mailbox)
  } finally {
    lock.release()
  }
}

// ------------------------------------------------------------------- reading

const people = (list = []) => list.filter((person) => person.address).map(({ name, address }) => ({ name: name || '', address }))

/** The text to show and the files attached, from a message's structure. */
export function readStructure(root) {
  const found = { text: null, html: null, files: [] }
  const visit = (node) => {
    if (node.childNodes?.length && node.type !== 'message/rfc822') {
      node.childNodes.forEach(visit)
      return
    }
    const part = node.part || '1'
    const name = node.dispositionParameters?.filename || node.parameters?.name || ''
    const body = node.disposition !== 'attachment' && !name
    if (body && node.type === 'text/plain' && !found.text) { found.text = part; return }
    if (body && node.type === 'text/html' && !found.html) { found.html = part; return }
    if (node.type?.startsWith('multipart/')) return
    found.files.push({
      part,
      name: name || (node.type === 'message/rfc822' ? 'Attached message.eml' : 'Attachment'),
      type: node.type || 'application/octet-stream',
      // Encoded files are about a third larger than the file itself.
      size: Math.round((node.size || 0) * (node.encoding === 'base64' ? 0.73 : 1)),
      contentId: node.id?.replace(/^<|>$/g, '') || null,
    })
  }
  if (root) visit(root)
  return found
}

function summary(message) {
  const { envelope = {}, flags } = message
  return {
    uid: message.uid,
    subject: envelope.subject || '',
    from: people(envelope.from),
    to: people(envelope.to),
    date: message.internalDate || envelope.date || null,
    read: flags.has('\\Seen'),
    starred: flags.has('\\Flagged'),
    answered: flags.has('\\Answered'),
    files: readStructure(message.bodyStructure).files.filter((file) => !file.contentId || !file.type.startsWith('image/')).length,
  }
}

const SUMMARY_FIELDS = { uid: true, flags: true, envelope: true, internalDate: true, bodyStructure: true }

export function listMessages(userId, { folder: path, page, q, show }) {
  return withMailbox(userId, async (client) => {
    const folders = await readFolders(client, true)
    const folder = path ? folders.find((item) => item.path === path) : folders.find((item) => item.role === 'inbox')
    if (!folder) throw new HttpError(404, 'This folder no longer exists')
    const result = await inFolder(client, folder.path, async (box) => {
      const start = (page - 1) * PAGE_SIZE
      if (!q && !show) {
        const last = box.exists - start
        const items = last > 0 ? await client.fetchAll(`${Math.max(1, last - PAGE_SIZE + 1)}:${last}`, SUMMARY_FIELDS) : []
        return { total: box.exists, items }
      }
      const uids = await client.search({
        ...(q ? { or: [{ from: q }, { to: q }, { subject: q }, { body: q }] } : {}),
        ...(show === 'unread' ? { seen: false } : {}),
        ...(show === 'starred' ? { flagged: true } : {}),
      }, { uid: true }) || []
      const wanted = uids.sort((a, b) => b - a).slice(start, start + PAGE_SIZE)
      const items = wanted.length ? await client.fetchAll(wanted.join(','), SUMMARY_FIELDS, { uid: true }) : []
      return { total: uids.length, items }
    })
    return {
      folders,
      folder: folder.path,
      page,
      pageSize: PAGE_SIZE,
      total: result.total,
      items: result.items.map(summary).sort((a, b) => b.uid - a.uid),
    }
  })
}

async function collect(stream) {
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)
  return Buffer.concat(chunks)
}

async function readText(client, uid, part) {
  if (!part) return ''
  const { content } = await client.download(String(uid), part, { uid: true, maxBytes: MAX_TEXT_BYTES })
  return content ? (await collect(content)).toString('utf8') : ''
}

/** Read one message. The folder must be open. */
async function readMessage(client, uid) {
  const message = await client.fetchOne(String(uid), { ...SUMMARY_FIELDS, headers: ['reply-to'] }, { uid: true })
  if (!message) throw new HttpError(404, 'This email is no longer in this folder')
  const structure = readStructure(message.bodyStructure)
  const [text, html] = [await readText(client, uid, structure.text), await readText(client, uid, structure.html)]
  return {
    ...summary(message),
    cc: people(message.envelope.cc),
    bcc: people(message.envelope.bcc),
    replyTo: people(message.envelope.replyTo),
    text,
    html,
    attachments: structure.files,
  }
}

export function openMessage(userId, { folder, uid }) {
  return withMailbox(userId, (client) => inFolder(client, folder, async () => {
    const message = await readMessage(client, uid)
    if (!message.read) await client.messageFlagsAdd(String(uid), ['\\Seen'], { uid: true })
    return { ...message, folder, read: true }
  }))
}

/** Pass a file to `send(file, stream)` while the mailbox is open. */
export function streamAttachment(userId, { folder, uid, part }, send) {
  return withMailbox(userId, (client) => inFolder(client, folder, async () => {
    const message = await client.fetchOne(String(uid), { uid: true, bodyStructure: true }, { uid: true })
    const file = message && readStructure(message.bodyStructure).files.find((item) => item.part === part)
    if (!file) throw new HttpError(404, 'This file is no longer there')
    const { content } = await client.download(String(uid), part, { uid: true })
    await send(file, content)
  }))
}

// ----------------------------------------------------------------- organising

const FLAGS = { read: ['add', '\\Seen'], unread: ['remove', '\\Seen'], star: ['add', '\\Flagged'], unstar: ['remove', '\\Flagged'] }

export function changeMessages(userId, { folder, uids, action }) {
  return withMailbox(userId, async (client) => {
    const range = uids.join(',')
    if (FLAGS[action]) {
      const [change, flag] = FLAGS[action]
      await inFolder(client, folder, () => (change === 'add'
        ? client.messageFlagsAdd(range, [flag], { uid: true })
        : client.messageFlagsRemove(range, [flag], { uid: true })))
      return
    }
    const folders = await readFolders(client)
    if (action === 'delete') {
      const role = folders.find((item) => item.path === folder)?.role
      if (!['trash', 'junk', 'drafts'].includes(role)) throw new HttpError(409, 'Move the email to Trash first')
      await inFolder(client, folder, () => client.messageDelete(range, { uid: true }))
      return
    }
    const target = await folderFor(client, folders, action)
    if (target === folder) return
    await inFolder(client, folder, () => client.messageMove(range, target, { uid: true }))
  })
}

// ------------------------------------------------------------- files to attach

/** Keep one part of a file until its email is sent. Large files arrive in parts
 *  because the host limits the size of a request. */
export async function saveUpload(userId, { fileId, position, name, type }, data) {
  const id = fileId || randomUUID()
  const [{ _sum: waiting }, first] = await Promise.all([
    db.mailUpload.aggregate({ where: { userId }, _sum: { bytes: true } }),
    position > 0 ? db.mailUpload.findFirst({ where: { userId, fileId: id, position: position - 1 }, select: { id: true } }) : null,
  ])
  if (position > 0 && !first) throw new HttpError(409, 'The upload was interrupted. Please add the file again.')
  if ((waiting.bytes || 0) + data.length > 2 * MAX_ATTACHMENT_BYTES) {
    throw new HttpError(413, 'Too many files are waiting to be sent. Remove some and try again.')
  }
  await db.mailUpload.create({
    data: { userId, fileId: id, position, name, contentType: type, bytes: data.length, data: encryptBuffer(data) },
  })
  return { fileId: id }
}

export const removeUpload = (userId, fileId) => db.mailUpload.deleteMany({ where: { userId, fileId } })

/** Remove files that were added to an email but never sent. */
export const clearOldUploads = () => db.mailUpload.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - UPLOAD_MAX_AGE) } } })

async function gatherFiles(client, userId, attachments) {
  const files = []
  for (const item of attachments) {
    if (item.fileId) {
      const parts = await db.mailUpload.findMany({ where: { userId, fileId: item.fileId }, orderBy: { position: 'asc' } })
      if (!parts.length) throw new HttpError(409, 'An attached file has expired. Please add it again.')
      files.push({ filename: parts[0].name, contentType: parts[0].contentType, content: Buffer.concat(parts.map((part) => decryptBuffer(Buffer.from(part.data)))) })
    } else {
      files.push(await inFolder(client, item.folder, async () => {
        const message = await client.fetchOne(String(item.uid), { uid: true, bodyStructure: true }, { uid: true })
        const file = message && readStructure(message.bodyStructure).files.find((entry) => entry.part === item.part)
        if (!file) throw new HttpError(409, 'A file from the original email is no longer there. Remove it and try again.')
        const { content } = await client.download(String(item.uid), item.part, { uid: true })
        return { filename: file.name, contentType: file.type === 'message/rfc822' ? 'application/octet-stream' : file.type, content: await collect(content) }
      }))
    }
  }
  if (files.reduce((sum, file) => sum + file.content.length, 0) > MAX_ATTACHMENT_BYTES) {
    throw new HttpError(413, 'The attached files are larger than 20 MB together. Remove some, or share a link instead.')
  }
  return files
}

// ------------------------------------------------------------ drafts and sending

const toAddress = ({ name, address }) => ({ name: name || '', address })

/** Headers that keep a reply in the same conversation in every mail app. */
async function threadHeaders(client, { original, draft }) {
  const source = original || draft
  if (!source) return {}
  const headers = await inFolder(client, source.folder, async () => {
    const message = await client.fetchOne(String(source.uid), { uid: true, headers: ['message-id', 'in-reply-to', 'references'] }, { uid: true })
    return message ? message.headers.toString('utf8').replace(/\r?\n[ \t]+/g, ' ') : ''
  })
  const ids = (name) => headers.match(new RegExp(`^${name}:(.*)$`, 'im'))?.[1].match(/<[^<>\s]+>/g) || []
  if (!original) {
    // A saved reply already holds the headers of its conversation.
    const [inReplyTo] = ids('in-reply-to')
    return inReplyTo ? { inReplyTo, references: ids('references') } : {}
  }
  const [messageId] = ids('message-id')
  if (!messageId) return {}
  return { inReplyTo: messageId, references: [...ids('references').slice(-20), messageId] }
}

export async function buildMail(client, userId, sender, body, messageId) {
  const [files, thread] = [await gatherFiles(client, userId, body.attachments), await threadHeaders(client, body)]
  return {
    from: { name: sender.name, address: sender.address },
    to: body.to.map(toAddress),
    cc: body.cc.map(toAddress),
    bcc: body.bcc.map(toAddress),
    subject: body.subject,
    // Mail servers may refuse to store lines that do not end in CRLF.
    text: body.text.replace(/\r\n|\r|\n/g, '\r\n'),
    messageId,
    date: new Date(),
    attachments: files,
    ...thread,
    // Files and text come from this server only, never from an address in the request.
    disableFileAccess: true,
    disableUrlAccess: true,
  }
}

export function render(mail, keepBcc) {
  const node = new MailComposer(mail).compile()
  node.keepBcc = keepBcc
  return node.build()
}

async function finishCompose(client, userId, body) {
  if (body.draft) {
    await inFolder(client, body.draft.folder, () => client.messageDelete(String(body.draft.uid), { uid: true })).catch(() => {})
  }
  const uploads = body.attachments.filter((item) => item.fileId).map((item) => item.fileId)
  if (uploads.length) await db.mailUpload.deleteMany({ where: { userId, fileId: { in: uploads } } })
}

const findByMessageId = (client, path, messageId) => inFolder(client, path, () => client.search({ header: { 'message-id': messageId } }, { uid: true }))

export function saveDraft(userId, body) {
  return withMailbox(userId, async (client, sender) => {
    const domain = sender.address.split('@')[1]
    const messageId = `<draft-${randomUUID()}@${domain}>`
    const raw = await render(await buildMail(client, userId, sender, body, messageId), true)
    const folders = await readFolders(client)
    const path = await folderFor(client, folders, 'drafts')
    const saved = await client.append(path, raw, ['\\Draft', '\\Seen'])
    if (!saved) throw new HttpError(503, 'The draft could not be saved. Please try again.')
    await finishCompose(client, userId, body)
    const uid = saved.uid || (await findByMessageId(client, path, messageId))?.at(-1)
    return inFolder(client, path, async () => ({ ...await readMessage(client, uid), folder: path }))
  })
}

const SEND_ERRORS = {
  EENVELOPE: 'The mail server refused an address. Check the recipients and try again.',
  EMESSAGE: 'The mail server refused this email. It may be too large or look like spam.',
}

export function sendMessage(userId, body) {
  return withMailbox(userId, async (client, sender) => {
    const messageId = `<${body.sendKey}@${sender.address.split('@')[1]}>`
    const folders = await readFolders(client)
    const sentPath = await folderFor(client, folders, 'sent')
    // The same email sent again, after a lost connection for example, goes out once.
    if ((await findByMessageId(client, sentPath, messageId))?.length) return { sent: true, refused: [] }

    const mail = await buildMail(client, userId, sender, body, messageId)
    const recipients = [...new Set([...body.to, ...body.cc, ...body.bcc].map((person) => person.address.toLowerCase()))]
    let refused
    try {
      const result = await smtpTransport(sender.address, sender.password).sendMail({
        envelope: { from: sender.address, to: recipients },
        raw: await render(mail, false),
      })
      refused = result.rejected
    } catch (error) {
      console.error('Staff email not sent:', error.code || error.name)
      throw new HttpError(error.responseCode >= 500 ? 422 : 503, SEND_ERRORS[error.code] || 'The email was not sent. Please try again in a moment.')
    }

    // The email is out. Whatever goes wrong below must not look like a failed send.
    let saved = true
    try {
      if (!(await findByMessageId(client, sentPath, messageId))?.length) {
        await client.append(sentPath, await render(mail, true), ['\\Seen'])
      }
    } catch (error) {
      console.error('Sent copy not saved:', reason(error))
      saved = false
    }
    try {
      if (body.original) {
        const flag = body.original.mode === 'forward' ? '$Forwarded' : '\\Answered'
        await inFolder(client, body.original.folder, () => client.messageFlagsAdd(String(body.original.uid), [flag], { uid: true }))
      }
      await finishCompose(client, userId, body)
    } catch (error) {
      console.error('After sending:', reason(error))
    }
    return { sent: true, saved, refused }
  })
}
