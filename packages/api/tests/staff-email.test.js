// Staff email against a real PostgreSQL database, IMAP server and SMTP server.
//
// Besides TEST_DATABASE_URL and TEST_DATABASE_URL_APP this needs:
//   TEST_IMAP_PORT and TEST_SMTP_PORT on 127.0.0.1, without TLS, that accept
//   any address with the password in TEST_MAIL_PASSWORD, deliver to each other,
//   and refuse to deliver to bounce@example.test.

import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { buildMail, readStructure, render } from '../lib/webmail.js'

const { TEST_DATABASE_URL: ownerUrl, TEST_DATABASE_URL_APP: appUrl, TEST_IMAP_PORT, TEST_SMTP_PORT, TEST_MAIL_PASSWORD } = process.env
const ready = ownerUrl && appUrl && TEST_IMAP_PORT && TEST_SMTP_PORT && TEST_MAIL_PASSWORD
const options = { skip: ready ? false : 'The test database and mail servers are not set' }

const PASSWORD = 'Harbour-Lantern-4821'
const OUTSIDE = `buyer-${randomUUID()}@example.test`

let base, server, owner, ann, ben, patient

async function call(method, path, { body, token, raw } = {}) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': raw ? 'application/octet-stream' : 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: raw || (body ? JSON.stringify(body) : undefined),
  })
  const type = response.headers.get('content-type') || ''
  return { status: response.status, headers: response.headers, data: type.includes('json') ? await response.json() : Buffer.from(await response.arrayBuffer()) }
}

const list = async (person, body = {}) => (await call('POST', '/mail/list', { token: person.token, body })).data
const folder = async (person, role) => (await list(person)).folders.find((item) => item.role === role)
const open = (person, path, uid) => call('GET', `/mail/message?folder=${encodeURIComponent(path)}&uid=${uid}`, { token: person.token })
const send = (person, body) => call('POST', '/mail/send', { token: person.token, body: { sendKey: randomUUID(), subject: 'Hello', text: 'Hello', ...body } })
const connect = (person, password = TEST_MAIL_PASSWORD) => call('PUT', '/mail/connection', { token: person.token, body: { password } })
async function find(person, subject, role = 'inbox') {
  const { path } = await folder(person, role)
  return { path, ...(await list(person, { folder: path, q: subject })).items[0] }
}
async function upload(person, name, parts) {
  let fileId
  for (const [position, raw] of parts.entries()) {
    const query = new URLSearchParams({ name, type: 'application/pdf', position, ...(fileId ? { fileId } : {}) })
    const { status, data } = await call('POST', `/mail/uploads?${query}`, { token: person.token, raw })
    assert.equal(status, 201)
    fileId = data.fileId
  }
  return fileId
}

if (ready) {
  before(async () => {
    Object.assign(process.env, {
      DATABASE_URL: ownerUrl, DATABASE_URL_APP: appUrl, VERCEL: '1', NODE_ENV: 'test',
      SMTP_HOST: '127.0.0.1', SMTP_PORT: TEST_SMTP_PORT, IMAP_HOST: '127.0.0.1', IMAP_PORT: TEST_IMAP_PORT,
    })
    const { PrismaClient } = await import('@prisma/client')
    owner = new PrismaClient({ datasources: { db: { url: ownerUrl } } })
    const { hashPassword } = await import('../lib/auth.js')
    const { default: app } = await import('../index.js')
    server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)) })
    base = `http://127.0.0.1:${server.address().port}/api`
    const person = async (firstName, role) => {
      const email = `${firstName.toLowerCase()}-${randomUUID()}@example.test`
      const user = await owner.user.create({ data: { email, firstName, lastName: 'Test', role, passwordHash: await hashPassword(PASSWORD) } })
      return { id: user.id, email, token: (await call('POST', '/auth/login', { body: { email, password: PASSWORD } })).data.token }
    }
    ann = await person('Ann', 'PROVIDER')
    ben = await person('Ben', 'PROVIDER')
    patient = await person('Pat', 'PATIENT')
  })
  after(async () => {
    server?.close()
    await owner?.$disconnect()
    const { prisma } = await import('../lib/prisma.js')
    await prisma.$disconnect()
  })
}

test('text, web text and files are told apart', () => {
  const plain = readStructure({ type: 'text/plain', encoding: '7bit', size: 10 })
  assert.deepEqual([plain.text, plain.html, plain.files], ['1', null, []])

  const mixed = readStructure({ type: 'multipart/mixed', childNodes: [
    { type: 'multipart/alternative', part: '1', childNodes: [{ type: 'text/plain', part: '1.1' }, { type: 'text/html', part: '1.2' }] },
    { type: 'text/plain', part: '2', disposition: 'attachment', dispositionParameters: { filename: 'notes.txt' } },
    { type: 'message/rfc822', part: '3', childNodes: [{ type: 'text/plain', part: '3.1' }] },
    { type: 'image/png', part: '4', id: '<logo@x>', encoding: 'base64', size: 1000 },
  ] })
  assert.equal(mixed.text, '1.1')
  assert.equal(mixed.html, '1.2')
  assert.deepEqual(mixed.files.map((file) => [file.part, file.name, file.contentId]), [
    ['2', 'notes.txt', null], ['3', 'Attached message.eml', null], ['4', 'Attachment', 'logo@x'],
  ])
  assert.deepEqual(readStructure(undefined).files, [])
})

test('every line of an email ends in CRLF, as strict mail servers require', async () => {
  for (const text of ['One\n\nTwo\n', 'One\r\nTwo\rThree', 'Jambo – habari\nTwo']) {
    const body = { to: [{ address: 'ben@example.test' }], cc: [], bcc: [{ address: 'x@example.test' }], subject: 'Lines', text, attachments: [] }
    const raw = await render(await buildMail(null, 'user', { name: 'Ann', address: 'ann@example.test' }, body, '<a@example.test>'), true)
    assert.doesNotMatch(raw.toString('latin1'), /(^|[^\r])\n|\r(?!\n)/)
  }
})

test('email is for signed-in staff only', options, async () => {
  assert.equal((await call('GET', '/mail')).status, 401)
  assert.equal((await call('GET', '/mail', { token: patient.token })).status, 403)
  assert.equal((await call('POST', '/mail/list', { token: ann.token, body: {} })).status, 409)
})

test('a mailbox opens only with its own password, which is stored encrypted', options, async () => {
  const wrong = await connect(ann, 'not-the-password')
  assert.equal(wrong.status, 409)
  assert.equal((await call('GET', '/mail', { token: ann.token })).data.connected, false)

  for (const person of [ann, ben]) {
    const { status, data } = await connect(person)
    assert.equal(status, 200)
    assert.deepEqual([data.connected, data.address], [true, person.email])
    assert.ok(!JSON.stringify(data).includes(TEST_MAIL_PASSWORD))
  }
  const saved = await owner.mailAccount.findUnique({ where: { userId: ann.id } })
  assert.ok(!JSON.stringify(saved).includes(TEST_MAIL_PASSWORD))
})

test('an email reaches a colleague and an outside address, and blind copies stay hidden', options, async () => {
  const subject = `Batch ${randomUUID()}`
  const bytes = [randomBytes(300_000), randomBytes(100_000)]
  const fileId = await upload(ann, 'Certificate – 1.pdf', bytes)
  const { status, data } = await send(ann, {
    to: [{ name: 'Ben Test', address: ben.email }], bcc: [{ address: OUTSIDE }], subject, text: 'Jambo Ben,\n\nSee the file.', attachments: [{ fileId }],
  })
  assert.equal(status, 200)
  assert.deepEqual(data, { sent: true, saved: true, refused: [] })
  assert.equal(await owner.mailUpload.count({ where: { userId: ann.id } }), 0)

  const received = await find(ben, subject)
  assert.equal(received.read, false)
  assert.equal(received.files, 1)
  const { data: { item } } = await open(ben, received.path, received.uid)
  assert.deepEqual(item.from, [{ name: 'Ann Test', address: ann.email }])
  assert.match(item.text, /^Jambo Ben,\r?\n\r?\nSee the file\./)
  assert.deepEqual(item.bcc, [])
  assert.equal(item.attachments[0].name, 'Certificate – 1.pdf')
  assert.equal((await find(ben, subject)).read, true)

  const file = await call('GET', `/mail/attachment?folder=${received.path}&uid=${received.uid}&part=${item.attachments[0].part}`, { token: ben.token })
  assert.ok(file.data.equals(Buffer.concat(bytes)))
  assert.match(file.headers.get('content-disposition'), /^attachment;/)
  assert.equal(file.headers.get('content-type'), 'application/octet-stream')

  const kept = await find(ann, subject, 'sent')
  assert.deepEqual((await open(ann, kept.path, kept.uid)).data.item.bcc.map((person) => person.address), [OUTSIDE])
  assert.equal(await find(ann, subject).then((mail) => mail.uid), undefined, 'the sender gets no copy in the inbox')
})

test('sending the same email twice delivers it once', options, async () => {
  const mail = { to: [{ address: ben.email }], subject: `Once ${randomUUID()}`, sendKey: randomUUID() }
  assert.equal((await send(ann, mail)).status, 200)
  assert.equal((await send(ann, mail)).status, 200)
  assert.equal((await list(ben, { q: mail.subject })).total, 1)
})

test('a reply stays in the conversation, and a forward carries the files', options, async () => {
  const subject = `Order ${randomUUID()}`
  await send(ann, { to: [{ address: ben.email }], subject, attachments: [{ fileId: await upload(ann, 'order.pdf', [Buffer.from('order')]) }] })
  const original = await find(ben, subject)
  const { data: { item } } = await open(ben, original.path, original.uid)

  await send(ben, { to: item.from, subject: `Re: ${subject}`, original: { folder: original.path, uid: original.uid, mode: 'reply' } })
  assert.equal((await find(ben, subject)).answered, true)
  assert.equal((await find(ann, subject)).subject, `Re: ${subject}`)

  const answer = await find(ann, subject)
  const saved = (await call('PUT', '/mail/draft', { token: ann.token, body: { to: [{ address: ben.email }], subject: `Later ${subject}`, original: { folder: answer.path, uid: answer.uid, mode: 'reply' } } })).data.item
  await send(ann, { to: [{ address: ben.email }], subject: `Later ${subject}`, draft: { folder: saved.folder, uid: saved.uid } })
  const { ImapFlow } = await import('imapflow')
  const client = new ImapFlow({ host: '127.0.0.1', port: Number(TEST_IMAP_PORT), secure: false, auth: { user: ben.email, pass: TEST_MAIL_PASSWORD }, logger: false })
  await client.connect()
  await client.mailboxOpen('INBOX')
  const later = await client.fetchOne(String((await find(ben, `Later ${subject}`)).uid), { headers: ['references'] }, { uid: true })
  assert.equal(later.headers.toString().match(/<[^<>]+>/g).length, 2, 'a reply finished later keeps its conversation')
  await client.logout()

  const forwarded = await send(ben, {
    to: [{ address: ann.email }], subject: `Fwd: ${subject}`,
    attachments: [{ folder: original.path, uid: original.uid, part: item.attachments[0].part }], original: { folder: original.path, uid: original.uid, mode: 'forward' },
  })
  assert.equal(forwarded.status, 200)
  assert.equal((await find(ann, `Fwd: ${subject}`)).files, 1)
})

test('refused addresses are reported, and nothing is marked as sent when all are refused', options, async () => {
  const subject = `Refused ${randomUUID()}`
  const some = await send(ann, { subject, to: [{ address: ben.email }, { address: 'bounce@example.test' }] })
  assert.deepEqual(some.data.refused, ['bounce@example.test'])
  const none = await send(ann, { subject: `None ${subject}`, to: [{ address: 'bounce@example.test' }] })
  assert.equal(none.status, 422)
  assert.equal((await find(ann, `None ${subject}`, 'sent')).uid, undefined)
  assert.equal((await send(ann, { to: [] })).status, 400)
  assert.equal((await send(ann, { to: [{ address: 'not an address' }] })).status, 400)
  assert.equal((await send(ann, { to: [{ address: ben.email, name: 'X\r\nBcc: spy@example.test' }], subject: `Header\r\nBcc: spy@example.test ${subject}` })).status, 200)
})

test('a draft can be saved, changed and sent', options, async () => {
  const subject = `Draft ${randomUUID()}`
  const save = (body) => call('PUT', '/mail/draft', { token: ann.token, body: { subject, ...body } })
  const first = await save({ text: 'One', bcc: [{ address: OUTSIDE }], attachments: [{ fileId: await upload(ann, 'a.pdf', [Buffer.from('file a')]) }] })
  assert.equal(first.status, 200)
  const one = first.data.item
  assert.equal(one.bcc[0].address, OUTSIDE)
  const attachments = [{ folder: one.folder, uid: one.uid, part: one.attachments[0].part }]
  const two = (await save({ text: 'Two', attachments, draft: { folder: one.folder, uid: one.uid } })).data.item
  assert.equal((await list(ann, { folder: one.folder, q: subject })).total, 1)
  assert.match(two.text, /^Two/)

  const sent = await send(ann, { subject, text: 'Three', to: [{ address: ben.email }], attachments: [{ folder: two.folder, uid: two.uid, part: two.attachments[0].part }], draft: { folder: two.folder, uid: two.uid } })
  assert.equal(sent.status, 200)
  assert.equal((await list(ann, { folder: one.folder, q: subject })).total, 0)
  assert.equal((await find(ben, subject)).files, 1)
})

test('email can be starred, filtered, archived, deleted and searched', options, async () => {
  const subject = `Sort ${randomUUID()}`
  await send(ann, { to: [{ address: ben.email }], subject, text: 'findable-word' })
  const mail = await find(ben, subject)
  const act = (action, path = mail.path, uid = mail.uid) => call('PATCH', '/mail/messages', { token: ben.token, body: { folder: path, uids: [uid], action } })

  assert.equal((await act('star')).status, 200)
  assert.ok((await list(ben, { show: 'starred' })).items.some((item) => item.subject === subject))
  assert.ok((await list(ben, { show: 'unread' })).items.some((item) => item.subject === subject))
  await act('read')
  assert.ok(!(await list(ben, { show: 'unread' })).items.some((item) => item.subject === subject))
  assert.equal((await list(ben, { q: 'findable-word' })).total, 1)

  assert.equal((await act('delete')).status, 409, 'only email in Trash is deleted for good')
  assert.equal((await act('archive')).status, 200)
  const archived = await find(ben, subject, 'archive')
  assert.ok(archived.uid)
  await act('trash', archived.path, archived.uid)
  const trashed = await find(ben, subject, 'trash')
  assert.equal((await act('delete', trashed.path, trashed.uid)).status, 200)
  assert.equal((await find(ben, subject, 'trash')).uid, undefined)
})

test('nobody can use another person’s files or mailbox', options, async () => {
  const fileId = await upload(ann, 'private.pdf', [Buffer.from('private')])
  assert.equal((await send(ben, { to: [{ address: ann.email }], attachments: [{ fileId }] })).status, 409)
  await call('DELETE', `/mail/uploads/${fileId}`, { token: ben.token })
  assert.equal(await owner.mailUpload.count({ where: { fileId } }), 1)
  const taken = await call('POST', `/mail/uploads?${new URLSearchParams({ name: 'x', position: 1, fileId })}`, { token: ben.token, raw: Buffer.from('x') })
  assert.equal(taken.status, 409)

  // If the account's address changes, the saved password is no longer used.
  await owner.user.update({ where: { id: ann.id }, data: { email: `new-${ann.email}` } })
  assert.equal((await call('GET', '/mail', { token: ann.token })).data.connected, false)
  assert.equal((await call('POST', '/mail/list', { token: ann.token, body: {} })).status, 409)
  await owner.user.update({ where: { id: ann.id }, data: { email: ann.email } })
})

test('a changed mailbox password asks the person to connect again', options, async () => {
  const { encryptString } = await import('../lib/crypto.js')
  await owner.mailAccount.update({ where: { userId: ann.id }, data: { passwordEncrypted: encryptString('old-password'), signature: 'Ann' } })
  const { status, data } = await call('POST', '/mail/list', { token: ann.token, body: {} })
  assert.equal(status, 409)
  assert.match(data.error, /connect your mailbox again/)
  assert.equal((await call('GET', '/mail', { token: ann.token })).data.connected, false)
  assert.equal((await connect(ann)).data.signature, 'Ann')
  assert.equal((await call('DELETE', '/mail/connection', { token: ann.token })).data.connected, false)
  assert.equal(await owner.mailAccount.count({ where: { userId: ann.id } }), 0)
})

test('a password saved with another key is asked for again, and kept until then', options, async () => {
  const { encryptString } = await import('../lib/crypto.js')
  const { config } = await import('../lib/config.js')
  assert.equal((await connect(ann)).status, 200)
  const key = config.objectEncryptionKey
  config.objectEncryptionKey = randomBytes(32).toString('base64')
  const passwordEncrypted = encryptString(TEST_MAIL_PASSWORD)
  config.objectEncryptionKey = key
  await owner.mailAccount.update({ where: { userId: ann.id }, data: { passwordEncrypted, signature: 'Ann' } })

  const { status, data } = await call('POST', '/mail/list', { token: ann.token, body: {} })
  assert.equal(status, 409)
  assert.match(data.error, /enter it again/)
  const account = (await call('GET', '/mail', { token: ann.token })).data
  assert.deepEqual([account.connected, account.reconnect, account.signature], [false, true, 'Ann'])
  assert.equal((await owner.mailAccount.findUnique({ where: { userId: ann.id } })).passwordEncrypted, passwordEncrypted)

  const again = (await connect(ann)).data
  assert.deepEqual([again.connected, again.reconnect, again.signature], [true, false, 'Ann'])
  assert.equal((await call('POST', '/mail/list', { token: ann.token, body: {} })).status, 200)
})
