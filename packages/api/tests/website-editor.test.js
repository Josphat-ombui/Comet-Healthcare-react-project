// The website editor's server side against a real PostgreSQL database: who may
// edit, drafts, publishing, versions, photos and the booking list.
//
// Needs the same disposable database as private-routing.test.js, see README.

import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

const { TEST_DATABASE_URL: ownerUrl, TEST_DATABASE_URL_APP: appUrl } = process.env
const options = { skip: ownerUrl && appUrl ? false : 'TEST_DATABASE_URL and TEST_DATABASE_URL_APP are not set' }
const PASSWORD = 'Harbour-Lantern-4821'
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')

let base, server, owner, admin, staff

async function call(method, path, { body, token, type = 'application/json' } = {}) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': type, 'X-Forwarded-For': `10.1.0.${Math.floor(Math.random() * 250)}`, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body && (Buffer.isBuffer(body) ? body : JSON.stringify(body)),
  })
  const isJson = response.headers.get('content-type')?.includes('json')
  return { status: response.status, headers: response.headers, data: isJson ? await response.json() : Buffer.from(await response.arrayBuffer()) }
}

const state = async () => (await call('GET', '/admin/content', { token: admin })).data
const live = async () => (await call('GET', '/content/site')).data
const save = async (changes) => call('PUT', '/admin/content/draft', { token: admin, body: { changes, revision: (await state()).revision } })
const publish = async (changes) => {
  const { data } = await save(changes)
  return call('POST', '/admin/content/publish', { token: admin, body: { revision: data.revision } })
}

async function account(role) {
  const { hashPassword } = await import('../lib/auth.js')
  const accessRole = await owner.accessRole.findFirst({ where: { code: role } })
  const email = `${role.toLowerCase()}-${randomUUID()}@example.test`
  await owner.user.create({
    data: { email, firstName: 'Test', lastName: role, role, status: 'ACTIVE', passwordHash: await hashPassword(PASSWORD), ...(accessRole ? { userRoles: { create: { roleId: accessRole.id } } } : {}) },
  })
  return (await call('POST', '/auth/login', { body: { email, password: PASSWORD } })).data.token
}

if (!options.skip) {
  before(async () => {
    Object.assign(process.env, { DATABASE_URL: ownerUrl, DATABASE_URL_APP: appUrl, VERCEL: '1', NODE_ENV: 'test' })
    const { PrismaClient } = await import('@prisma/client')
    owner = new PrismaClient({ datasources: { db: { url: ownerUrl } } })
    await owner.setting.deleteMany({ where: { key: { in: ['website', 'website_draft'] } } })
    await owner.siteVersion.deleteMany()
    await owner.sitePhoto.deleteMany()
    const { default: app } = await import('../index.js')
    server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)) })
    base = `http://127.0.0.1:${server.address().port}/api`
    admin = await account('ADMIN')
    staff = await account('STAFF')
  })
  after(async () => {
    server?.close()
    await owner?.$disconnect()
    const { prisma } = await import('../lib/prisma.js')
    await prisma.$disconnect()
  })
}

test('only administrators can use the editor', options, async () => {
  for (const [method, path, body] of [
    ['GET', '/admin/content'],
    ['PUT', '/admin/content/draft', { changes: {}, revision: 0 }],
    ['POST', '/admin/content/publish', { revision: 0 }],
    ['GET', '/admin/content/versions'],
    ['GET', '/admin/photos'],
    ['DELETE', '/admin/photos/x'],
  ]) {
    assert.equal((await call(method, path, { body })).status, 401, `visitor ${method} ${path}`)
    assert.equal((await call(method, path, { body, token: staff })).status, 403, `staff ${method} ${path}`)
  }
})

test('visitors see a change only after it is published', options, async () => {
  assert.deepEqual(await live(), { changes: {}, version: 0 })
  const changes = { home: { hero: { title: 'Draft title' } }, junk: { x: 1 } }
  assert.equal((await save(changes)).status, 200)
  assert.deepEqual((await live()).changes, {})

  const { data } = await call('POST', '/admin/content/publish', { token: admin, body: { revision: (await state()).revision } })
  assert.equal(data.version, 1)
  assert.deepEqual(await live(), { changes: { home: { hero: { title: 'Draft title' } } }, version: 1 })
  assert.match((await call('GET', '/content/site')).headers.get('cache-control'), /s-maxage=15/)
  assert.match((await call('GET', '/content/site', { token: admin })).headers.get('cache-control'), /no-store/)
})

test('two windows cannot overwrite each other', options, async () => {
  const { revision } = await state()
  const results = await Promise.all(['A', 'B'].map((title) =>
    call('PUT', '/admin/content/draft', { token: admin, body: { changes: { home: { hero: { title } } }, revision } })))
  assert.deepEqual(results.map((result) => result.status).sort(), [200, 409])
  assert.equal((await call('POST', '/admin/content/publish', { token: admin, body: { revision } })).status, 409)
})

test('content that would break or endanger the website is refused', options, async () => {
  const before = await live()
  for (const changes of [
    { home: { hero: { primary: { label: 'Go', to: 'javascript:alert(1)' } } } },
    { home: { hero: { image: 'https://example.com/tracker.gif' } } },
    { global: { phone: '' } },
    { home: { hero: { image: '/api/content/photos/missing' } } },
    { look: { profiles: [{ id: 'own-1', name: 'Mine', base: 'logo', main: 'red;}' }] } },
  ]) {
    const result = await publish(changes)
    assert.equal(result.status, 422)
    assert.ok(result.data.issues.length)
  }
  assert.deepEqual(await live(), before)
})

test('every published version is kept and can be brought back', options, async () => {
  assert.equal((await publish({ home: { hero: { title: 'Second' } } })).data.version, 2)
  assert.equal((await publish({ home: { hero: { title: 'Second' } } })).status, 409, 'nothing new')
  const { items } = (await call('GET', '/admin/content/versions', { token: admin })).data
  assert.deepEqual(items.map((item) => item.number), [2, 1, 0])
  assert.deepEqual(items[0].summary, ['home'])
  assert.equal(items[0].author, 'Test ADMIN')

  const { data: first } = await call('GET', '/admin/content/versions/1', { token: admin })
  await publish(first.changes)
  assert.equal((await live()).changes.home.hero.title, 'Draft title')
  assert.equal((await call('GET', '/admin/content/versions/999', { token: admin })).status, 404)
  assert.equal((await call('GET', '/admin/content/versions/abc', { token: admin })).status, 404)
  await assert.rejects(
    import('../lib/prisma.js').then(({ prisma }) => prisma.siteVersion.updateMany({ data: { number: 77 } })),
    /permission denied|42501/
  )
})

test('photos are stored, served to everyone and protected while in use', options, async () => {
  const upload = (body, type) => call('POST', '/admin/photos?name=Lab', { token: admin, body, type })
  assert.equal((await upload(Buffer.from('<svg onload="alert(1)"/>'), 'image/svg+xml')).status, 415)
  assert.equal((await upload(Buffer.from('<html>not a photo</html>'), 'image/png')).status, 415)
  assert.equal((await upload(Buffer.alloc(1_600_000), 'image/png')).status, 413)
  assert.equal((await call('POST', '/admin/photos', { token: staff, body: PNG, type: 'image/png' })).status, 403)

  const { status, data: photo } = await upload(PNG, 'image/png')
  assert.equal(status, 201)
  assert.equal((await call('PUT', `/admin/photos/${photo.id}/small`, { token: admin, body: PNG, type: 'image/png' })).status, 200)
  assert.equal((await call('PUT', `/admin/photos/${photo.id}/small`, { token: admin, body: PNG, type: 'image/png' })).status, 404, 'a photo never changes')

  const served = await call('GET', photo.url.replace('/api', ''))
  assert.deepEqual(served.data, PNG)
  assert.equal(served.headers.get('content-type'), 'image/png')
  assert.equal(served.headers.get('x-content-type-options'), 'nosniff')
  assert.match(served.headers.get('cache-control'), /immutable/)
  assert.equal((await call('GET', '/content/photos/none')).status, 404)

  const remove = () => call('DELETE', `/admin/photos/${photo.id}`, { token: admin })
  await publish({ home: { hero: { image: photo.url } } })
  assert.equal((await remove()).status, 409, 'on the website')
  await publish({})
  assert.equal((await remove()).status, 409, 'needed by an earlier version')
  const { data: spare } = await upload(PNG, 'image/png')
  assert.equal((await call('DELETE', `/admin/photos/${spare.id}`, { token: admin })).status, 200)
  const { items } = (await call('GET', '/admin/photos', { token: admin })).data
  assert.ok(items.some((item) => item.url === photo.url) && !items.some((item) => item.url === spare.url))
})

test('published specialists can be booked, and message routing stays as it was', options, async () => {
  const { DEFAULT_SITE_CONTENT } = await import('../../web/src/content/index.js')
  const people = DEFAULT_SITE_CONTENT.experts.profiles.items
  const inboxes = () => owner.inbox.findMany({ orderBy: { id: 'asc' }, select: { code: true, name: true, email: true, providerId: true } })
  const before = await inboxes()
  const items = [
    { ...people[0], name: 'Dr. Renamed', email: 'other@example.test' },
    { ...people[1], visible: false },
    ...people.slice(3),
    { ...people[0], slug: '', name: 'Zoë Test', email: '' },
  ]
  const { status, data } = await publish({ experts: { profiles: { items } } })
  assert.equal(status, 200)
  assert.equal(data.changes.experts.profiles.items.at(-1).slug, 'zoe-test')

  const { items: listed } = (await call('GET', '/providers?pageSize=50')).data
  const slugs = listed.map((person) => person.slug)
  assert.equal(listed.find((person) => person.slug === people[0].slug).name, 'Dr. Renamed')
  assert.ok(!slugs.includes(people[1].slug), 'hidden')
  assert.ok(!slugs.includes(people[2].slug), 'removed')
  assert.ok(slugs.includes('zoe-test'))
  const { provider } = (await call('GET', '/providers/zoe-test')).data
  assert.ok(!JSON.stringify([listed, provider]).includes('@'), 'email addresses stay private')
  const day = new Date(Date.now() + 7 * 86_400_000)
  while ([0, 6].includes(day.getUTCDay())) day.setUTCDate(day.getUTCDate() + 1)
  const { slots } = (await call('GET', `/providers/zoe-test/slots?date=${day.toISOString().slice(0, 10)}`)).data
  assert.equal(slots[0].start, '09:00')
  assert.deepEqual(await inboxes(), before)

  await publish({})
  const restored = (await call('GET', '/providers?pageSize=50')).data.items.map((person) => person.slug)
  assert.deepEqual(new Set(restored), new Set(people.map((person) => person.slug)))
})

test('colour profiles are saved, and shown once chosen and published', options, async () => {
  const before = (await live()).changes
  const profile = { id: 'own-1', name: 'Green', base: 'logo', main: '#1E6B3A' }
  const { data: draft } = await save({ look: { theme: 'own-1', profiles: [{ ...profile, junk: 1 }] } })
  const stored = (await state()).draft.look
  assert.equal(stored.theme, 'own-1')
  assert.deepEqual(Object.fromEntries(Object.entries(stored.profiles[0]).filter(([, value]) => value)), profile)
  assert.deepEqual((await live()).changes, before)

  assert.equal((await call('POST', '/admin/content/publish', { token: admin, body: { revision: draft.revision } })).status, 200)
  assert.deepEqual((await live()).changes.look, stored)
})

test('booking hours chosen in the editor replace the old ones, and nothing else changes them', options, async () => {
  const { DEFAULT_SITE_CONTENT } = await import('../../web/src/content/index.js')
  const people = DEFAULT_SITE_CONTENT.experts.profiles.items
  const [person, other] = people
  const hours = async (slug) => (await call('GET', `/providers/${slug}`)).data.schedules
    .map(({ dayOfWeek, startTime, endTime, slotMinutes }) => [dayOfWeek, startTime, endTime, slotMinutes]).sort()
  const before = [await hours(person.slug), await hours(other.slug)]
  const put = (changes, extra = []) => publish({ experts: { profiles: { items: [{ ...person, ...changes }, ...people.slice(1), ...extra] } } })

  assert.equal((await put({ bookingDays: '6', bookingFrom: '12:00', bookingUntil: '08:00' })).status, 422)
  assert.deepEqual(await hours(person.slug), before[0])

  const added = { ...person, slug: '', name: 'Hours Test', bookingDays: '2', bookingFrom: '10:00', bookingUntil: '11:00' }
  assert.equal((await put({ bookingDays: '1,6', bookingFrom: '08:00', bookingUntil: '12:00' }, [added])).status, 200)
  assert.deepEqual(await hours(person.slug), [[1, '08:00', '12:00', 30], [6, '08:00', '12:00', 30]])
  assert.deepEqual(await hours('hours-test'), [[2, '10:00', '11:00', 30]])
  assert.deepEqual(await hours(other.slug), before[1])

  // A change to other words leaves the hours alone, also when they are no longer set here.
  assert.equal((await put({ title: 'New title' })).status, 200)
  assert.deepEqual(await hours(person.slug), [[1, '08:00', '12:00', 30], [6, '08:00', '12:00', 30]])
})
