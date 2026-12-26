// Test only: answers the website's requests in the browser, so the editor can be looked at without a database.
const KEY = 'fake.site'
const person = { id: 'u1', firstName: 'Test', lastName: 'Admin', role: 'ADMIN', email: 'admin@example.test' }
const first = {
  revision: 3, version: 32, publishedAt: '2026-12-26T10:00:00Z',
  published: { look: { theme: 'blue', profiles: [{ id: 'own-1', name: 'Siriba', base: 'logo', main: '', accent: '#AFC150', dark: '', bright: '', tint: '', page: '#0C66C7', line: '', ink: '', slate: '' }] }, popups: { greeting: { hello: 'Karibu Comet Healthcare.' } } },
}
first.draft = first.published
const read = () => JSON.parse(localStorage.getItem(KEY)) || first
const write = (state) => localStorage.setItem(KEY, JSON.stringify(state))
if (new URLSearchParams(location.search).has('fresh')) localStorage.clear()
if (!location.pathname.startsWith('/login')) localStorage.setItem('comet.token', 'test')
const theme = new URLSearchParams(location.search).get('theme')
if (theme) { const s = read(); write({ ...s, published: { ...s.published, look: { ...first.published.look, theme } }, draft: { ...s.draft, look: { ...first.published.look, theme } } }) }
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10)
const slots = Array.from({ length: 10 }, (_, i) => ({ start: `${String(9 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`, end: `${String(9 + Math.floor((i + 1) / 2)).padStart(2, '0')}:${i % 2 ? '00' : '30'}`, available: i % 3 !== 1 }))
const items = [1, 2, 3].map((n) => ({ id: `a${n}`, code: `CMT-TEST${n}`, patientName: `Test Client ${n}`, patientEmail: `client${n}@example.test`, company: 'Example Ltd', date: day(n + 1), startTime: '09:00', endTime: '09:30', status: ['SCHEDULED', 'CONFIRMED', 'COMPLETED'][n - 1], provider: { name: 'Dr. George Wafula', specialty: 'Quality' } }))
window.fetch = async (input, { method = 'GET', body } = {}) => {
  const path = String(input).replace(/^.*\/api/, '')
  const data = body && typeof body === 'string' ? JSON.parse(body) : body
  const reply = (value, status = 200) => ({ ok: status < 400, status, headers: new Headers(), json: async () => value })
  const s = read()
  if (path === '/auth/me' || path === '/auth/login') return reply({ user: person, token: 'test' })
  if (path === '/content/site') return reply({ changes: s.published, version: s.version })
  if (path === '/admin/content') return reply(s)
  if (path === '/admin/content/draft') {
    if (data.revision !== s.revision) return reply({ error: 'edited elsewhere' }, 409)
    write({ ...s, draft: data.changes, revision: s.revision + 1 }); return reply({ revision: s.revision + 1 })
  }
  if (path === '/admin/content/publish') { const n = { ...s, published: s.draft, version: s.version + 1, revision: s.revision + 1 }; write(n); return reply({ changes: n.published, version: n.version, revision: n.revision, publishedAt: new Date().toISOString() }) }
  if (path === '/admin/content/versions') return reply({ items: [{ number: s.version, summary: ['home', 'look'], createdAt: '2026-12-26T10:00:00Z', author: 'Test Admin' }, { number: 0, summary: [], createdAt: '2026-12-22T10:00:00Z', author: null }] })
  if (path.startsWith('/admin/photos')) return reply({ items: [] })
  if (path === '/admin/stats') return reply({ totals: { appointments: 14, users: 6, providers: 8 }, appointmentsByStatus: { SCHEDULED: 1, CONFIRMED: 1, COMPLETED: 12 }, inquiriesByStatus: { NEW: 3 }, upcoming: items.slice(0, 2) })
  if (path.startsWith('/admin/appointments')) return reply({ items })
  if (/\/slots/.test(path)) return reply({ slots })
  if (/^\/providers\/[\w-]+$/.test(path)) return reply({ provider: { id: path, slug: path.split('/').pop(), name: 'x' }, schedules: [1, 3, 5].map((dayOfWeek) => ({ dayOfWeek, startTime: '08:30', endTime: '16:00' })) })
  if (path === '/safety-reports') return reply({ open: true })
  if (path === '/inquiries' && method === 'POST') return reply({ reference: 'ENQ-TEST0001', recipient: null, emailed: true }, 201)
  if (path === '/appointments' && method === 'POST') return reply({ appointment: { code: 'CMT-TEST9' }, emailed: true }, 201)
  return reply({ error: 'Not part of this test.', items: [] }, 404)
}
