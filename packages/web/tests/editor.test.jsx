import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import fs from 'node:fs'
import path from 'node:path'
import App from '../src/App.jsx'
import { DEFAULT_SITE_CONTENT } from '../src/content/index.js'
import { contentLeaves, getAt, resolveContent, setAt } from '../src/content/model.js'
import { carryOver, findWords, listChanges, matchClick } from '../src/pages/portal/editor/changes.js'
import { completeLink } from '../src/pages/portal/editor/Fields.jsx'
import { describePath, fieldLabel, locate, PAGES, PLACES } from '../src/pages/portal/editor/places.js'

const D = DEFAULT_SITE_CONTENT
const edit = (target, value) => setAt(D, target, value)

describe('editor map', () => {
  it('has a place to edit everything on the website', () => {
    const lost = contentLeaves(D).map(([leaf]) => leaf).filter((leaf) => !leaf.startsWith('layout.') && !locate(leaf))
    expect(lost).toEqual([])
    for (const place of PLACES) for (const section of place.sections) expect(getAt(D, section.path), section.path).toBeTruthy()
  })

  it('lists the same sections, in the same order, as the pages', () => {
    for (const page of PAGES) {
      const file = `${page.id[0].toUpperCase()}${page.id.slice(1)}.jsx`
      const source = fs.readFileSync(path.resolve(import.meta.dirname, '../src/pages', file), 'utf8')
      const onPage = [...source.matchAll(/<Section id="(\w+)"([^>]*)>/g)].map(([, id, rest], i) => [id, i === 0 || /\bfixed\b/.test(rest)])
      const inEditor = page.sections.filter((item) => !item.extra).map((item) => [item.id, Boolean(item.fixed)])
      expect(inEditor, page.id).toEqual(onPage)
    }
  })

  it('names every field in plain words', () => {
    for (const [leaf] of contentLeaves(D)) expect(fieldLabel(leaf), leaf).toMatch(/^[A-Z][^_{}]*$/)
    expect(describePath('home.finalCta.title')).toEqual({ place: 'Home', section: 'Closing banner', field: 'Title' })
    expect(describePath('experts.profiles.items.0.bio').place).toBe('People')
  })
})

describe('editor helpers', () => {
  it('describes changes the way a person would', () => {
    const next = setAt(edit('home.hero.title', 'New title'), 'layout.about.hidden', ['values'])
    expect(listChanges(D, next)).toEqual([
      { place: 'Home', items: [expect.objectContaining({ where: 'Top of the page, Title', before: D.home.hero.title, after: 'New title' })] },
      { place: 'About us', items: [expect.objectContaining({ where: 'Values', text: 'Hidden' })] },
    ])
    expect(listChanges(D, edit('home.trust.partners', D.home.trust.partners.slice(1)))[0].items[0].text).toBe('1 removed')
    expect(listChanges(D, edit('home.trust.partners', [...D.home.trust.partners].reverse()))[0].items[0].text).toBe('New order')
  })

  it('keeps each person in one place', () => {
    for (const { name } of D.experts.profiles.items) {
      expect(contentLeaves(D).filter(([path, value]) => /\.name$/.test(path) && value === name)).toHaveLength(1)
    }
  })

  it('carries a new company phone to every page', () => {
    const phone = carryOver(edit('global.phone', '+254 711 111 111'), 'global.phone', D.global.phone)
    expect(phone.content.global.whatsapp).toBe('+254 711 111 111')
    expect(carryOver(edit('global.phone', ''), 'global.phone', D.global.phone).count).toBe(0)
    expect(carryOver(edit('home.hero.title', 'x'), 'home.hero.title', D.home.hero.title).count).toBe(0)
  })

  it('finds words and the field behind a click', () => {
    expect(findWords(D, 'machakos').length).toBeGreaterThan(1)
    expect(matchClick(D, 'home.trust', { texts: ['Made in Machakos'] })).toBe('home.trust.items.0.title')
    expect(matchClick(D, 'home.hero', { texts: [`${D.home.hero.title} ${D.home.hero.highlight}`] })).toBe('home.hero.title')
    expect(matchClick(D, 'home.hero', { src: D.home.hero.image, alt: D.home.hero.imageAlt })).toBe('home.hero.image')
    expect(matchClick(D, 'home.range', { texts: ['Pamol'] })).toBe('products.range.items.0.name')
    expect(matchClick(D, 'home.hero', { texts: ['Not on the website'] })).toBe(null)
  })

  it('completes links people type without the technical part', () => {
    expect(completeLink('www.example.com')).toBe('https://www.example.com')
    expect(completeLink('info@example.com')).toBe('mailto:info@example.com')
    expect(completeLink('+254 700 000 000')).toBe('tel:+254700000000')
    expect(completeLink('/book')).toBe('/book')
  })
})

describe('website editor', () => {
  let saved
  let calls

  beforeEach(() => {
    localStorage.setItem('comet.token', 'test')
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
    Element.prototype.scrollIntoView = vi.fn()
    saved = { published: {}, draft: {}, revision: 0, version: 0, publishedAt: null }
    calls = []
    vi.stubGlobal('fetch', vi.fn(async (input, options = {}) => {
      const url = String(input)
      const body = options.body && JSON.parse(options.body)
      calls.push([options.method || 'GET', url, body])
      const reply = (data, status = 200) => ({ ok: status < 400, status, json: async () => data })
      if (url === '/api/auth/me') return reply({ user: { id: 'u1', firstName: 'Amina', role: 'ADMIN' } })
      if (url === '/api/content/site') return reply({ changes: {}, version: 0 })
      if (url === '/api/admin/content') return reply(saved)
      if (url === '/api/admin/content/draft') {
        if (body.revision !== saved.revision) return reply({ error: 'edited elsewhere' }, 409)
        saved = { ...saved, draft: body.changes, revision: saved.revision + 1 }
        return reply({ revision: saved.revision })
      }
      if (url === '/api/admin/content/publish') {
        saved = { ...saved, published: saved.draft, version: 1, revision: saved.revision + 1 }
        return reply({ changes: saved.published, version: 1, revision: saved.revision })
      }
      if (/^\/api\/providers\/[\w-]+$/.test(url)) return reply({ provider: {}, schedules: [{ dayOfWeek: 1, startTime: '08:30', endTime: '16:00' }, { dayOfWeek: 3, startTime: '08:30', endTime: '16:00' }] })
      if (url === '/api/admin/stats' || url.startsWith('/api/admin/appointments')) return reply({ error: 'none' }, 500)
      throw new Error(`Unexpected fetch: ${url}`)
    }))
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  const openEditor = async (query = '') => {
    render(<MemoryRouter initialEntries={[`/portal/admin/website${query}`]}><App /></MemoryRouter>)
  }

  it('saves a draft by itself, undoes it, and publishes only when asked', async () => {
    await openEditor('?page=home&section=hero')
    const title = await screen.findByLabelText('Title', {}, { timeout: 30000 })
    fireEvent.change(title, { target: { value: 'Medicines for everyone' } })
    await waitFor(() => expect(saved.draft).toEqual({ home: { hero: { title: 'Medicines for everyone' } } }), { timeout: 4000 })
    expect(saved.published).toEqual({})

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(title).toHaveValue(D.home.hero.title)
    fireEvent.click(screen.getByRole('button', { name: 'Redo' }))
    expect(title).toHaveValue('Medicines for everyone')

    fireEvent.click(screen.getByRole('button', { name: /^Publish \d+ change/ }))
    const dialog = await screen.findByRole('dialog', { name: 'Publish your changes?' })
    expect(within(dialog).getByText('Medicines for everyone')).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Publish now' }))
    await waitFor(() => expect(saved.version).toBe(1))
    expect(await screen.findByRole('button', { name: 'All published' })).toBeDisabled()
  })

  it('makes, changes, chooses and deletes colour profiles', async () => {
    const click = (name) => fireEvent.click(screen.getByRole('button', { name }))
    await openEditor('?page=look')
    fireEvent.click(await screen.findByRole('button', { name: 'New colour profile' }, { timeout: 30000 }))
    expect(screen.getByLabelText('Name')).toHaveValue('My colours')
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Summer' } })
    fireEvent.change(screen.getByLabelText('Highlight'), { target: { value: '#7ed957' } })
    fireEvent.change(screen.getByLabelText('Colour code of Main colour'), { target: { value: 'ffd400' } })
    expect(screen.getByText(/White words on this colour are hard to read/)).toBeInTheDocument()
    click('Make Main colour readable')
    expect(screen.queryByText(/White words on this colour are hard to read/)).toBeNull()
    click('Reset Main colour')
    const only = { base: 'red', name: 'Summer', main: '', accent: '#7ED957' }
    await waitFor(() => expect(saved.draft.look).toEqual({ profiles: [expect.objectContaining(only)] }), { timeout: 4000 })

    // Only the preview follows until it is chosen.
    click('Use on the website')
    click('All colour profiles')
    expect(screen.getByRole('button', { name: /^Summer/, pressed: true })).toBeInTheDocument()
    click('Copy Summer')
    expect(screen.getByLabelText('Name')).toHaveValue('Summer copy')
    expect(screen.getByLabelText('Highlight')).toHaveValue('#7ed957')
    click('All colour profiles')

    fireEvent.click(screen.getByRole('button', { name: /^Publish \d+ change/ }))
    const dialog = await screen.findByRole('dialog', { name: 'Publish your changes?' })
    expect(within(dialog).getByText('Comet red')).toBeInTheDocument()
    expect(within(dialog).getAllByText('New colour profile')).toHaveLength(2)
    fireEvent.click(within(dialog).getByRole('button', { name: 'Publish now' }))
    await waitFor(() => expect(saved.version).toBe(1))
    expect(saved.published.look.theme).toBe(saved.published.look.profiles[0].id)

    click('Delete Summer')
    expect(screen.getByRole('button', { name: /^Comet red/, pressed: true })).toBeInTheDocument()
    click('Undo')
    expect(screen.getByRole('button', { name: /^Summer(?! copy)/, pressed: true })).toBeInTheDocument()
  })

  it('blocks publishing until a problem is fixed', async () => {
    saved.draft = { global: { email: 'not-an-email' } }
    await openEditor()
    fireEvent.click(await screen.findByRole('button', { name: /^Publish \d+ change/ }, { timeout: 30000 }))
    const dialog = await screen.findByRole('dialog', { name: 'Publish your changes?' })
    expect(within(dialog).getByRole('button', { name: 'Publish now' })).toBeDisabled()
    fireEvent.click(within(dialog).getByRole('button', { name: /Contact details › Email/ }))
    expect(await screen.findByLabelText('Email')).toHaveValue('not-an-email')
  })

  it('never overwrites work saved in another window', async () => {
    await openEditor('?page=home&section=hero')
    const title = await screen.findByLabelText('Title', {}, { timeout: 30000 })
    saved = { ...saved, revision: 5, draft: { home: { hero: { title: 'From the other window' } } } }
    fireEvent.change(title, { target: { value: 'Mine' } })
    fireEvent.click(await screen.findByRole('button', { name: /Show the latest version/ }, { timeout: 4000 }))
    await waitFor(() => expect(screen.getByLabelText('Title')).toHaveValue('From the other window'))
    expect(resolveContent(saved.draft).home.hero.title).toBe('From the other window')
  })

  it('changes the design, colours and side of a pop-up card', async () => {
    await openEditor('?page=popups&section=prompts')
    fireEvent.click(await screen.findByRole('button', { name: /Side effect or complaint/, expanded: false }, { timeout: 30000 }))
    fireEvent.change(screen.getByLabelText('Design'), { target: { value: 'flask' } })
    fireEvent.click(screen.getByRole('button', { name: 'Honey' }))
    fireEvent.change(screen.getByLabelText('Where it comes in'), { target: { value: 'left' } })
    fireEvent.change(screen.getByLabelText('Longest pause between two cards'), { target: { value: '120' } })
    fireEvent.change(screen.getByLabelText('How cards, greeting and welcome card come in'), { target: { value: 'fade' } })
    fireEvent.click(screen.getByRole('switch', { name: 'Show this card' }))
    await waitFor(() => expect(saved.draft.popups?.prompts.items?.[0].visible).toBe(false), { timeout: 4000 })
    expect(saved.draft.popups.prompts).toMatchObject({ everyTo: '120', entry: 'fade' })
    expect(saved.draft.popups.prompts.items[0]).toMatchObject({ design: 'flask', colours: 'honey', side: 'left' })
  })

  it('arranges the pop-up cards and sets how they are ordered', async () => {
    await openEditor('?page=popups&section=prompts')
    const [first, second, third] = DEFAULT_SITE_CONTENT.popups.prompts.items.map((item) => item.title)
    fireEvent.change(await screen.findByLabelText(`Place of ${third}`, {}, { timeout: 30000 }), { target: { value: '0' } })
    fireEvent.change(screen.getByLabelText('Order of the cards'), { target: { value: 'listed' } })
    await waitFor(() => expect(saved.draft.popups?.prompts.order).toBe('listed'), { timeout: 4000 })
    expect(saved.draft.popups.prompts.items.slice(0, 3).map((item) => item.title)).toEqual([third, first, second])
    expect(screen.getByLabelText(`Place of ${third}`)).toHaveValue('0')
  })

  it('hides, moves, adds and removes', async () => {
    await openEditor('?page=home')
    fireEvent.click(await screen.findByRole('button', { name: 'Hide Reasons to trust you' }, { timeout: 30000 }))
    fireEvent.click(screen.getByRole('button', { name: 'Move Where to go next down' }))
    await waitFor(() => expect(saved.draft.layout?.home.hidden).toEqual(['trust']), { timeout: 4000 })
    expect(saved.draft.layout.home.order.slice(0, 3)).toEqual(['trust', 'valueProps', 'next'])
    cleanup()

    await openEditor('?page=testimonials&section=list')
    fireEvent.click(await screen.findByRole('button', { name: 'Add another' }, { timeout: 30000 }))
    fireEvent.change(screen.getByLabelText('Quote'), { target: { value: 'Reliable supply.' } })
    await waitFor(() => expect(saved.draft.testimonials?.list.items[0].quote).toBe('Reliable supply.'), { timeout: 4000 })
    fireEvent.click(screen.getByRole('button', { name: 'Remove Reliable supply.' }))
    await waitFor(() => expect(saved.draft.testimonials).toBeUndefined(), { timeout: 4000 })
  })

  it('changes the words of a form, its drawing and its background', async () => {
    await openEditor('?page=contact&section=details')
    fireEvent.click(await screen.findByRole('button', { name: 'Questions on the form', expanded: false }, { timeout: 30000 }))
    const name = within(screen.getByRole('group', { name: 'Question “Full name”' }))
    fireEvent.change(name.getByLabelText('Question'), { target: { value: 'Your full name' } })
    fireEvent.change(name.getByLabelText('Example inside the box'), { target: { value: 'Amina Odhiambo' } })
    await waitFor(() => expect(saved.draft.contact?.details.fields).toEqual({ name: { label: 'Your full name', placeholder: 'Amina Odhiambo' } }), { timeout: 4000 })
    cleanup()

    await openEditor('?page=contact&section=guide')
    fireEvent.click(await screen.findByRole('button', { name: /^Drawing/, expanded: false }, { timeout: 30000 }))
    fireEvent.click(screen.getByRole('button', { name: 'DNA helix' }))
    fireEvent.click(screen.getByRole('button', { name: D.contact.guide.tone === 'white' ? 'Soft tint' : 'White' }))
    await waitFor(() => expect(saved.draft.contact?.guide).toEqual({ art: 'helix', tone: D.contact.guide.tone === 'white' ? 'tint' : 'white' }), { timeout: 4000 })

    fireEvent.click(screen.getByRole('button', { name: 'Put back what visitors see now' }))
    await waitFor(() => expect(saved.draft.contact?.guide).toBeUndefined(), { timeout: 4000 })
    expect(saved.draft.contact.details.fields.name.label).toBe('Your full name')
  })

  it('sets the days and hours when someone can be booked', async () => {
    await openEditor('?page=people&section=profiles')
    const [person] = D.experts.profiles.items
    fireEvent.click(await screen.findByRole('button', { name: person.name, expanded: false }, { timeout: 30000 }))
    expect(await screen.findByText('Now Mon, Wed, 08:30 to 16:00.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Change the hours' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sat', pressed: false }))
    fireEvent.change(screen.getByLabelText('Until'), { target: { value: '12:00' } })
    await waitFor(() => expect(saved.draft.experts?.profiles.items[0]).toMatchObject({ bookingDays: '1,3,6', bookingFrom: '08:30', bookingUntil: '12:00' }), { timeout: 4000 })
    fireEvent.click(screen.getByRole('button', { name: 'Leave the hours as they were' }))
    await waitFor(() => expect(saved.draft.experts).toBeUndefined(), { timeout: 4000 })
  })

  it('wears the colours of the website, and new ones as soon as they are chosen', async () => {
    saved.draft = { look: { theme: 'logo' } }
    await openEditor('?page=look')
    await screen.findByRole('button', { name: /^Logo red and yellow/, pressed: true }, { timeout: 30000 })
    const { dataset } = document.documentElement
    expect(dataset.theme).toBe('logo')
    fireEvent.click(screen.getByRole('button', { name: /^Comet blue/, pressed: false }))
    await waitFor(() => expect(dataset.theme).toBe('blue'))
    fireEvent.click(screen.getByRole('link', { name: 'Dashboard' }))
    await waitFor(() => expect(dataset.theme).toBe(D.look.theme)) // Not published, so the rest keeps its colours.
  })

  it('goes from the menu to any part of the website', async () => {
    await openEditor()
    const menu = within(await screen.findByRole('navigation', { name: 'Parts of the website' }, { timeout: 30000 }))
    for (const place of PLACES) expect(menu.getByRole('button', { name: place.label })).toBeInTheDocument()
    fireEvent.click(menu.getByRole('button', { name: 'Sign-in pages' }))
    fireEvent.click(screen.getByRole('button', { name: /^Forgot password/ }))
    expect(screen.getByLabelText('Message after sending')).toHaveValue(D.account.forgot.done)
    fireEvent.click(screen.getByRole('button', { name: /Next part/ }))
    expect(screen.getByRole('heading', { name: 'New password', level: 1 })).toBeInTheDocument()
  })
})

describe('admin area', () => {
  it('has its own menu, without the menu and footer of the website', async () => {
    localStorage.setItem('comet.token', 'test')
    vi.stubGlobal('fetch', vi.fn(async (input) => {
      const url = String(input)
      const reply = (data) => ({ ok: true, status: 200, json: async () => data })
      if (url === '/api/auth/me') return reply({ user: { id: 'u1', firstName: 'Amina', role: 'ADMIN' } })
      if (url === '/api/content/site') return reply({ changes: { look: { theme: 'red' } }, version: 1 })
      if (url === '/api/admin/stats') return reply({ totals: { appointments: 4, users: 2, providers: 8 }, appointmentsByStatus: { SCHEDULED: 2 }, inquiriesByStatus: { NEW: 1 }, upcoming: [] })
      if (url.startsWith('/api/admin/appointments')) return reply({ items: [{ id: 'a1', code: 'CMT-1', patientName: 'Client One', patientEmail: 'one@example.test', date: '2027-01-05', startTime: '09:00', endTime: '09:30', status: 'SCHEDULED' }] })
      return { ok: false, status: 404, json: async () => ({ error: 'none' }) }
    }))
    render(<MemoryRouter initialEntries={['/portal/admin']}><App /></MemoryRouter>)
    expect(await screen.findByRole('heading', { name: 'Hello Amina', level: 1 }, { timeout: 30000 })).toBeInTheDocument()
    expect(document.documentElement.dataset.theme).toBe('red')
    expect(screen.queryByRole('contentinfo')).toBeNull()
    expect(screen.queryByRole('navigation', { name: 'Main navigation' })).toBeNull()
    expect(screen.getByText('2 bookings to confirm')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Edit your website' })).toHaveAttribute('href', '/portal/admin/website')
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Admin sections' })).getByRole('button', { name: /^Bookings/ }))
    expect(await screen.findByRole('heading', { name: 'Bookings', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('Client One')).toBeInTheDocument()
    cleanup()
    vi.unstubAllGlobals()
    localStorage.clear()
  })
})
