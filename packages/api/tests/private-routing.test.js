// Proves that a website message reaches one person and nobody else, against a
// real PostgreSQL database and a local mail server that records every envelope.
//
// Needs a disposable database prepared as in README -> "Privacy tests":
//   TEST_DATABASE_URL (owner) and TEST_DATABASE_URL_APP (comet_app).

import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import net from 'node:net'

const { TEST_DATABASE_URL: ownerUrl, TEST_DATABASE_URL_APP: appUrl } = process.env
const options = { skip: ownerUrl && appUrl ? false : 'TEST_DATABASE_URL and TEST_DATABASE_URL_APP are not set' }

const PASSWORD = 'Harbour-Lantern-4821'
const QA = 'qualityassurance@comethealthcares.com'
const QC = 'qc@comethealthcares.com'
const SALES = 'sales@comethealthcares.com'
const INFO = 'info@comethealthcares.com'

let base, server, smtp, owner, admin, qa, qc
let mails = []
let refuse = null

/** Minimal SMTP server. `refuse` makes it reject recipients with that reply. */
function startSmtp() {
  const smtpServer = net.createServer((socket) => {
    let mail = { rcpt: [], data: '' }
    let inData = false
    let buffer = ''
    socket.on('error', () => {})
    socket.write('220 test\r\n')
    socket.on('data', (chunk) => {
      buffer += chunk
      let end
      while ((end = buffer.indexOf('\r\n')) !== -1) {
        const line = buffer.slice(0, end)
        buffer = buffer.slice(end + 2)
        if (inData) {
          if (line !== '.') { mail.data += `${line}\n`; continue }
          inData = false
          mails.push(mail)
          mail = { rcpt: [], data: '' }
          socket.write('250 queued\r\n')
        } else if (/^RCPT TO/i.test(line)) {
          if (refuse) { socket.write(`${refuse}\r\n`); continue }
          mail.rcpt.push(line.match(/<(.*?)>/)[1])
          socket.write('250 ok\r\n')
        } else if (/^DATA/i.test(line)) {
          inData = true
          socket.write('354 go\r\n')
        } else if (/^QUIT/i.test(line)) {
          socket.end('221 bye\r\n')
        } else socket.write('250 ok\r\n')
      }
    })
  })
  return new Promise((resolve) => smtpServer.listen(0, '127.0.0.1', () => resolve(smtpServer)))
}

let visitor = 0
async function call(method, path, { body, token, headers } = {}) {
  visitor += 1
  const response = await fetch(`${base}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Forwarded-For': `10.0.${visitor >> 8}.${visitor & 255}`,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  return { status: response.status, data: await response.json() }
}

const signIn = async (email) => (await call('POST', '/auth/login', { body: { email, password: PASSWORD } })).data.token
const send = (extra) => call('POST', '/inquiries', {
  body: { name: 'Amina Visitor', email: `amina-${randomUUID()}@example.test`, message: `Private words ${randomUUID()}`, ...extra },
})
const assigned = async (token) => (await call('GET', '/inquiries/assigned', { token })).data.items
const sentTo = (address) => mails.filter((mail) => mail.rcpt.includes(address))
const mailbox = async (code) => (await call('GET', '/admin/mailboxes', { token: admin })).data.mailboxes.find((item) => item.code === code)
const linkIn = (mail) => mail.data.replace(/=\n/g, '').match(/token=(?:3D)?([0-9a-f]{64})/)[1]

/** Invite an inbox holder and set the password through the emailed link. */
async function openInbox(code, address) {
  const { id } = await mailbox(code)
  mails = []
  const invited = await call('POST', `/admin/mailboxes/${id}/invite`, { token: admin })
  assert.equal(invited.status, 200)
  assert.deepEqual(mails.map((mail) => mail.rcpt), [[address]])
  const reset = await call('POST', '/auth/reset-password', { body: { token: linkIn(mails[0]), password: PASSWORD } })
  assert.equal(reset.status, 200)
  return signIn(address)
}

if (!options.skip) {
  before(async () => {
    smtp = await startSmtp()
    Object.assign(process.env, {
      DATABASE_URL: ownerUrl, DATABASE_URL_APP: appUrl, VERCEL: '1', NODE_ENV: 'test',
      SMTP_HOST: '127.0.0.1', SMTP_PORT: String(smtp.address().port), SMTP_USER: '', SMTP_PASS: '',
      MAIL_FROM: 'Comet Healthcare <no-reply@comethealthcares.com>', CRON_SECRET: 'cron-test-secret',
    })
    const { PrismaClient } = await import('@prisma/client')
    owner = new PrismaClient({ datasources: { db: { url: ownerUrl } } })
    const { hashPassword } = await import('../lib/auth.js')
    const role = await owner.accessRole.findFirst({ where: { code: 'ADMIN' } })
    const email = `admin-${randomUUID()}@example.test`
    await owner.user.create({
      data: { email, firstName: 'Test', lastName: 'Admin', role: 'ADMIN', passwordHash: await hashPassword(PASSWORD), userRoles: { create: { roleId: role.id } } },
    })
    const { default: app } = await import('../index.js')
    server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)) })
    base = `http://127.0.0.1:${server.address().port}/api`
    admin = await signIn(email)
    qa = await openInbox('dr-george-wafula', QA)
    qc = await openInbox('bramwel-wambua', QC)
  })
  after(async () => {
    server?.close()
    smtp?.close()
    await owner?.$disconnect()
    const { prisma } = await import('../lib/prisma.js')
    await prisma.$disconnect()
  })
  beforeEach(() => { mails = []; refuse = null })
}

test('a message to a named person is emailed and shown to that person only', options, async () => {
  const { status, data } = await send({ recipient: 'dr-george-wafula', topic: 'catalogue' })
  assert.equal(status, 201)
  assert.match(data.reference, /^ENQ-/)
  assert.equal(data.recipient.name, 'Dr. George Wafula')

  const staffMails = mails.filter((mail) => mail.data.includes('Private words'))
  assert.deepEqual(staffMails.map((mail) => mail.rcpt), [[QA]])
  assert.equal(mails.length, 2, 'one email to the recipient and one confirmation to the visitor')
  assert.ok(!/^(cc|bcc):/im.test(mails.map((mail) => mail.data).join('\n')))

  assert.ok((await assigned(qa)).some((item) => item.id === data.id))
  assert.ok(!(await assigned(qc)).some((item) => item.id === data.id))
  for (const [method, path, body] of [
    ['GET', `/inquiries/${data.id}`],
    ['PATCH', `/inquiries/${data.id}`, { status: 'ARCHIVED' }],
    ['POST', `/inquiries/${data.id}/transfer`, { recipient: 'bramwel-wambua' }],
  ]) {
    for (const [who, token] of [['colleague', qc], ['administrator', admin]]) {
      assert.equal((await call(method, path, { token, body })).status, 404, `${who} ${method} ${path}`)
    }
    assert.equal((await call(method, path, { body })).status, 401)
  }
})

test('replies go straight between the visitor and the recipient', options, async () => {
  const email = `reply-${randomUUID()}@example.test`
  await send({ email, recipient: 'dr-george-wafula' })
  assert.match(sentTo(QA)[0].data, new RegExp(`^Reply-To: [^:]*${email}`, 'm'))
  assert.match(sentTo(email)[0].data, new RegExp(`^Reply-To: [^:]*${QA}`, 'm'))
})

test('each topic has one owner and anything else goes to the info inbox only', options, async () => {
  for (const [topic, address] of [['quality', QA], ['laboratory', QC], ['catalogue', SALES], ['general', INFO], ['no-such-topic', INFO], [undefined, INFO]]) {
    mails = []
    assert.equal((await send({ topic })).status, 201)
    assert.deepEqual(mails.filter((mail) => mail.data.includes('Private words')).map((mail) => mail.rcpt), [[address]], `topic ${topic}`)
  }
  mails = []
  await send({ kind: 'CATALOG' })
  assert.equal(sentTo(SALES).length, 1)
})

test('a person who cannot receive messages is never replaced by someone else', options, async () => {
  const before = await owner.inquiry.count()
  assert.equal((await send({ recipient: 'nobody-here' })).status, 409)
  assert.equal(await owner.inquiry.count(), before)
  assert.equal(mails.length, 0)
})

test('one recipient address can never carry several addresses', options, async () => {
  assert.equal((await send({ email: `a@example.test, ${QC}` })).status, 400)
  assert.equal((await send({ name: `X\r\nBcc: ${QC}`, recipient: 'dr-george-wafula' })).status, 201)
  assert.equal(sentTo(QC).length, 0)
})

test('administrators see where a message is, never who wrote it or what it says', options, async () => {
  const email = `hidden-${randomUUID()}@example.test`
  const { data } = await send({ email, name: 'Secret Sender', subject: 'Secret subject', recipient: 'dr-george-wafula' })
  const list = await call('GET', '/admin/inquiries', { token: admin })
  assert.equal(list.data.canOpen, false)
  const row = list.data.items.find((item) => item.id === data.id)
  assert.equal(row.recipient.code, 'dr-george-wafula')
  assert.deepEqual(row.emails.map((item) => item.status), ['SENT', 'SENT'])
  assert.doesNotMatch(JSON.stringify(list.data), /Secret|Private words|hidden-/)
  const search = await call('GET', `/admin/inquiries?q=${encodeURIComponent('Secret Sender')}`, { token: admin })
  assert.equal(search.data.items.length, 0)
})

test('oversight must be granted by name, and each use is logged', options, async () => {
  const { data } = await send({ recipient: 'dr-george-wafula' })
  const me = (await call('GET', '/auth/me', { token: admin })).data.user
  assert.equal((await call('GET', `/inquiries/${data.id}`, { token: admin })).status, 404)

  await call('PUT', `/admin/oversight/${me.id}`, { token: admin, body: { granted: true } })
  assert.equal((await call('GET', '/admin/stats', { token: admin })).status, 200, 'still an administrator')
  assert.equal((await call('GET', `/inquiries/${data.id}`, { token: admin })).status, 200)
  await call('PUT', `/admin/oversight/${me.id}`, { token: admin, body: { granted: false } })
  assert.equal((await call('GET', `/inquiries/${data.id}`, { token: admin })).status, 404)

  const log = await owner.auditLog.findMany({ where: { actorId: me.id }, select: { action: true, resourceId: true } })
  assert.equal(log.filter((row) => row.action === 'INQUIRY_OVERSIGHT_OPENED' && row.resourceId === data.id).length, 1)
  assert.ok(log.some((row) => row.action === 'MESSAGE_OVERSIGHT_GRANTED'))
  assert.ok(log.some((row) => row.action === 'MESSAGE_OVERSIGHT_REMOVED'))
})

test('passing a message on moves it, records who did it, and ends the first holder’s access', options, async () => {
  const { data } = await send({ recipient: 'dr-george-wafula' })
  mails = []
  const moved = await call('POST', `/inquiries/${data.id}/transfer`, { token: qa, body: { recipient: 'bramwel-wambua' } })
  assert.equal(moved.status, 200)
  assert.deepEqual(mails.map((mail) => mail.rcpt), [[QC]])
  assert.equal((await call('GET', `/inquiries/${data.id}`, { token: qa })).status, 404)
  const { item } = (await call('GET', `/inquiries/${data.id}`, { token: qc })).data
  assert.equal(item.transfers.length, 1)
  assert.equal(item.transfers[0].from, 'Dr. George Wafula')
  assert.equal(item.transfers[0].by, 'George Wafula')
  assert.ok(item.transfers[0].at)
})

test('a waiting email is not sent to a holder who has passed the message on', options, async () => {
  refuse = '451 try later'
  const { data } = await send({ recipient: 'dr-george-wafula' })
  refuse = null
  await call('POST', `/inquiries/${data.id}/transfer`, { token: qa, body: { recipient: 'bramwel-wambua' } })
  await owner.emailDelivery.updateMany({ where: { inquiryId: data.id, status: 'PENDING' }, data: { nextAttemptAt: new Date(0) } })
  mails = []
  await call('GET', '/jobs/email-retry', { headers: { Authorization: 'Bearer cron-test-secret' } })
  assert.equal(sentTo(QA).length, 0)
  const rows = await owner.emailDelivery.findMany({ where: { inquiryId: data.id, kind: 'INQUIRY_STAFF' }, orderBy: { createdAt: 'asc' } })
  assert.deepEqual(rows.map((row) => row.status), ['CANCELLED', 'SENT'])
})

test('a failed email keeps the message, shows its state and is retried once', options, async () => {
  refuse = '451 try later'
  const { status, data } = await send({ recipient: 'dr-george-wafula' })
  assert.equal(status, 201)
  assert.ok((await assigned(qa)).some((item) => item.id === data.id))
  const row = (await call('GET', '/admin/inquiries', { token: admin })).data.items.find((item) => item.id === data.id)
  assert.equal(row.emails[0].status, 'PENDING')
  assert.ok(row.emails[0].lastError)
  assert.ok(!row.emails[0].lastError.includes('@'))

  refuse = null
  assert.equal((await call('GET', '/jobs/email-retry')).status, 401)
  await owner.emailDelivery.updateMany({ where: { inquiryId: data.id }, data: { nextAttemptAt: new Date(0) } })
  const headers = { Authorization: 'Bearer cron-test-secret' }
  await Promise.all([call('GET', '/jobs/email-retry', { headers }), call('GET', '/jobs/email-retry', { headers })])
  assert.equal(sentTo(QA).length, 1, 'two retries at once send one email')
})

test('sending the same form twice saves and emails it once', options, async () => {
  const body = { submissionKey: randomUUID(), email: `twice-${randomUUID()}@example.test`, recipient: 'dr-george-wafula' }
  const [first, second] = await Promise.all([send(body), send(body)])
  assert.equal(first.data.reference, second.data.reference)
  assert.equal(await owner.inquiry.count({ where: { email: body.email } }), 1)
  assert.equal(sentTo(QA).length, 1)
})

test('spam limits: hidden field and messages per address', options, async () => {
  assert.equal((await send({ website: 'http://spam.test' })).status, 400)
  const email = `many-${randomUUID()}@example.test`
  for (let i = 0; i < 5; i += 1) assert.equal((await send({ email })).status, 201)
  assert.equal((await send({ email })).status, 429)
})

test('a new address needs its code, and its holder never sees earlier messages', options, async () => {
  const { id } = await mailbox('julius-mala')
  const julius = await openInbox('julius-mala', 'production@comethealthcares.com')
  const { data: old } = await send({ recipient: 'julius-mala' })
  const address = `new-${randomUUID()}@example.test`
  mails = []
  await call('PATCH', `/admin/mailboxes/${id}`, { token: admin, body: { email: address } })
  const code = sentTo(address)[0].data.match(/code: ([A-Z0-9]{8})/)[1]
  assert.equal((await call('POST', `/admin/mailboxes/${id}/confirm`, { token: admin, body: { code: 'WRONG123' } })).status, 400)

  mails = []
  await send({ recipient: 'julius-mala' })
  assert.equal(sentTo('production@comethealthcares.com').length, 1, 'the confirmed address stays in use')
  assert.equal(sentTo(address).length, 0)

  assert.equal((await call('POST', `/admin/mailboxes/${id}/confirm`, { token: admin, body: { code } })).status, 200)
  assert.equal((await call('GET', `/inquiries/${old.id}`, { token: julius })).status, 404, 'the old account is unlinked')
  const successor = await openInbox('julius-mala', address)
  assert.equal((await assigned(successor)).length, 0)
  const { data: fresh } = await send({ recipient: 'julius-mala' })
  assert.deepEqual((await assigned(successor)).map((item) => item.id), [fresh.id])
})

test('registering with a staff address first gives no way into their inbox', options, async () => {
  const email = 'engineering@comethealthcares.com'
  const squatter = await call('POST', '/auth/register', { body: { firstName: 'Not', lastName: 'Josphat', email, password: 'Squatter-Pass-9931' } })
  const login = await call('POST', '/auth/login', { body: { email, password: 'Squatter-Pass-9931' } })
  await new Promise((resolve) => setTimeout(resolve, 1100))
  const holder = await openInbox('josphat-ombui', email)
  await send({ recipient: 'josphat-ombui' })
  assert.equal((await assigned(holder)).length, 1)
  for (const token of [squatter.data.token, login.data.token, login.data.legacyToken]) {
    assert.equal((await call('GET', '/inquiries/assigned', { token })).status, 401)
  }
  assert.equal((await call('POST', '/auth/login', { body: { email, password: 'Squatter-Pass-9931' } })).status, 401)
})

test('signing out or being disabled ends access at once', options, async () => {
  const token = await signIn(QC)
  assert.equal((await call('GET', '/inquiries/assigned', { token })).status, 200)
  assert.equal((await call('POST', '/auth/logout', { token })).status, 200)
  assert.equal((await call('GET', '/inquiries/assigned', { token })).status, 401)
  assert.equal((await call('GET', '/auth/me', { token })).status, 401)
})

test('an administrator cannot reach an inbox by changing its holder’s account', options, async () => {
  const { ownerUserId } = await owner.inbox.findFirst({ where: { code: 'dr-george-wafula' } })
  const changed = await call('PATCH', `/identity/users/${ownerUserId}`, { token: admin, body: { email: 'mine@example.test' } })
  assert.equal(changed.status, 409)
})

test('bookings notify the chosen expert only, and hide the client’s notes from administrators', options, async () => {
  const day = new Date(Date.now() + 7 * 86_400_000)
  while (![2, 3].includes(day.getUTCDay())) day.setUTCDate(day.getUTCDate() + 1)
  const date = day.toISOString().slice(0, 10)
  const slots = (await call('GET', `/providers/dr-george-wafula/slots?date=${date}`)).data.slots.filter((slot) => slot.available)
  const email = `book-${randomUUID()}@example.test`
  const booked = await call('POST', '/appointments', {
    body: { providerSlug: 'dr-george-wafula', date, startTime: slots[0].start, patientName: 'Amina Visitor', patientEmail: email, notes: 'Confidential formulation' },
  })
  assert.equal(booked.status, 201)
  assert.deepEqual(mails.map((mail) => mail.rcpt[0]).sort(), [email, QA].sort())
  const { code } = booked.data.appointment

  const mine = async (token) => (await call('GET', '/appointments/assigned', { token })).data.items.map((item) => item.code)
  assert.ok((await mine(qa)).includes(code))
  assert.ok(!(await mine(qc)).includes(code))
  assert.doesNotMatch(JSON.stringify((await call('GET', '/admin/appointments', { token: admin })).data), /Confidential formulation/)

  assert.equal((await call('PATCH', `/appointments/${code}/status`, { token: qc, body: { status: 'CANCELLED' } })).status, 404)
  mails = []
  assert.equal((await call('PATCH', `/appointments/${code}/status`, { token: qa, body: { status: 'CONFIRMED' } })).status, 200)
  assert.deepEqual(mails.map((mail) => mail.rcpt), [[email]])
})

test('internal messaging: administrators cannot open a thread that is not theirs', options, async () => {
  const userId = async (token) => (await call('GET', '/auth/me', { token })).data.user.id
  const thread = await call('POST', '/messaging/threads', { token: qa, body: { subject: 'Direct note', recipients: [`user:${await userId(qc)}`] } })
  assert.equal(thread.status, 201)
  const path = `/messaging/threads/${thread.data.thread.id}`
  const sent = await call('POST', `${path}/messages`, {
    token: qa, body: { body: 'For Bramwel only', recipients: [`user:${await userId(qc)}`] }, headers: { 'Idempotency-Key': randomUUID() },
  })
  assert.equal(sent.status, 201)
  assert.equal((await call('GET', `${path}/messages`, { token: qc })).status, 200)
  assert.equal((await call('GET', `${path}/messages`, { token: admin })).status, 404)
})

// ------------------------------------------------------------ safety reports

const PV = 'pv@comethealthcares.com'
const EVENT = {
  about: 'ADVERSE_EVENT', productName: 'Pamol', eventDescription: 'Private rash words', seriousness: ['NONE'],
  role: 'PATIENT', name: 'Amina Reporter', phone: '+254 700 000 000', consent: true,
}
const report = (extra) => call('POST', '/safety-reports', { body: { ...EVENT, ...extra } })
const allMail = () => mails.map((mail) => mail.data.replace(/=\n/g, '')).join('\n')
let pv

test('the safety form stays closed until someone reads the code sent to its mailbox', options, async () => {
  assert.equal((await call('GET', '/safety-reports')).data.open, false)
  const before = await owner.inquiry.count()
  assert.equal((await report()).status, 409)
  assert.equal(await owner.inquiry.count(), before)
  assert.equal(mails.length, 0, 'never sent to another inbox instead')
  const admins = (await call('GET', '/admin/mailboxes', { token: admin })).data
  assert.equal(admins.topics.find((topic) => topic.code === 'safety').recipient, null)

  const { id } = await mailbox('pharmacovigilance')
  await call('PATCH', `/admin/mailboxes/${id}`, { token: admin, body: { email: PV } })
  assert.equal((await call('GET', '/safety-reports')).data.open, false)
  const code = sentTo(PV)[0].data.match(/code: ([A-Z0-9]{8})/)[1]
  assert.equal((await call('POST', `/admin/mailboxes/${id}/confirm`, { token: admin, body: { code } })).status, 200)
  assert.equal((await call('GET', '/safety-reports')).data.open, true)
  pv = await openInbox('pharmacovigilance', PV)
})

test('a fatal case reaches pharmacovigilance only, with its 48-hour deadline', options, async () => {
  const email = `family-${randomUUID()}@example.test`
  const { status, data } = await report({ email, seriousness: ['HOSPITAL'], outcome: 'DIED', batchNumber: 'B-771', otherMedicines: 'Metformin' })
  assert.equal(status, 201)
  assert.match(data.reference, /^SAF-[A-Z0-9]{8}$/)
  assert.deepEqual([data.priority, data.notified, data.emailed], [2, true, true])

  assert.deepEqual(mails.map((mail) => mail.rcpt[0]).sort(), [email, PV].sort())
  assert.ok(mails.every((mail) => mail.rcpt.length === 1))
  const staff = sentTo(PV)[0].data
  assert.match(staff, /^Subject: FATAL CASE, report within 48 hours: SAF-/m)
  assert.match(staff, /^X-Priority: 1/m)
  for (const text of ['A DEATH WAS REPORTED', 'B-771', 'Metformin', 'East Africa Time']) assert.ok(allMail().includes(text), text)
  assert.doesNotMatch(sentTo(email)[0].data, /rash|Pamol|Metformin|died|death/i, 'no health details to the reporter')

  const item = (await assigned(pv)).find((row) => row.reference === data.reference)
  assert.equal(new Date(item.safety.reportBy) - new Date(item.createdAt), 48 * 3_600_000)
  assert.ok(item.safety.sections.flatMap((section) => section.rows).some(([label, value]) => label === 'Expiry date' && value === 'Not given'))
  for (const token of [qa, qc, admin]) assert.equal((await call('GET', `/inquiries/${item.id}`, { token })).status, 404)
  const log = await call('GET', '/admin/inquiries', { token: admin })
  assert.ok(log.data.items.some((row) => row.reference === data.reference))
  assert.doesNotMatch(JSON.stringify(log.data), /Pamol|rash|Amina Reporter|Metformin/)
  const moved = await call('POST', `/inquiries/${item.id}/transfer`, { token: pv, body: { recipient: 'bramwel-wambua' } })
  assert.equal(moved.status, 409)
})

test('a phone number is enough, and a serious case is marked', options, async () => {
  const { status, data } = await report({ seriousness: ['HOSPITAL'] })
  assert.equal(status, 201)
  assert.deepEqual([data.priority, data.notified, data.emailed], [1, true, false])
  assert.deepEqual(mails.map((mail) => mail.rcpt), [[PV]])
  assert.match(mails[0].data, /^Subject: SERIOUS safety report: SAF-/m)
  assert.doesNotMatch(mails[0].data, /^Reply-To:/im)
})

test('a product problem keeps nothing about a person’s health', options, async () => {
  const { data } = await report({ about: 'PRODUCT_COMPLAINT', problemType: 'DAMAGED', problemDescription: 'Leaking bottle', patientAge: '40', seriousness: ['DEATH'] })
  assert.equal(data.priority, 0)
  const saved = await owner.inquiry.findFirst({ where: { reference: data.reference } })
  assert.ok(saved.report.consentAt)
  for (const key of ['patientAge', 'seriousness', 'eventDescription', 'consent']) assert.ok(!(key in saved.report), key)
})

test('a safety report that cannot be emailed is kept, and the sender is not told otherwise', options, async () => {
  refuse = '451 try later'
  const submissionKey = randomUUID()
  const { status, data } = await report({ submissionKey, seriousness: ['DEATH'] })
  assert.equal(status, 201)
  assert.equal(data.notified, false)
  assert.equal((await report({ submissionKey })).data.reference, data.reference)
  assert.ok((await assigned(pv)).some((row) => row.reference === data.reference))
})

test('safety reports need consent, a way to reply and the facts that apply', options, async () => {
  for (const [extra, path] of [
    [{ consent: false }, 'consent'],
    [{ phone: '' }, 'phone'],
    [{ phone: 'none' }, 'phone'],
    [{ seriousness: [] }, 'seriousness'],
    [{ eventDescription: '' }, 'eventDescription'],
    [{ about: 'BOTH' }, 'problemType'],
    [{ website: 'http://spam.test' }, 'website'],
  ]) {
    const { status, data } = await report(extra)
    assert.equal(status, 400, path)
    assert.ok(data.issues.some((issue) => issue.path === path), path)
  }
  assert.equal((await report({ consent: false })).data.issues.length, 1)
  const badEmail = (await report({ email: `a@example.test, ${QC}` })).data.issues
  assert.deepEqual(badEmail.map((issue) => [issue.path, issue.message]), [['email', 'Please enter a valid email address']])
  const empty = await report({ about: 'BOTH', productName: '', eventDescription: '', seriousness: [], phone: '', consent: false })
  assert.equal(empty.data.issues.length, 7, 'every problem is listed at once')
  assert.equal(mails.length, 0)
})

test('a colleague can pass a side effect sent as an ordinary message to pharmacovigilance', options, async () => {
  const { data } = await send({ recipient: 'dr-george-wafula' })
  assert.equal((await call('POST', `/inquiries/${data.id}/transfer`, { token: qa, body: { recipient: 'pharmacovigilance' } })).status, 200)
  assert.ok((await assigned(pv)).some((row) => row.id === data.id))
})
