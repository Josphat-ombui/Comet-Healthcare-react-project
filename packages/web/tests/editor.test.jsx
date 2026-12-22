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
    expect(describePath('experts.profiles.items.0.bio').place).toBe('Specialists')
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

  it('carries a person’s new name and a new company phone to every page', () => {
    const { name } = D.experts.profiles.items[0]
    const renamed = carryOver(edit('experts.profiles.items.0.name', 'Dr. New Name'), 'experts.profiles.items.0.name', name)
    expect(renamed.count).toBeGreaterThan(1)
    expect(renamed.content.team.members.items.map((person) => person.name)).toContain('Dr. New Name')
    expect(JSON.stringify(renamed.content)).not.toContain(`"name":${JSON.stringify(name)}`)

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

    fireEvent.click(screen.getByRole('button', { name: 'Publish' }))
    const dialog = await screen.findByRole('dialog', { name: 'Publish your changes?' })
    expect(within(dialog).getByText('Medicines for everyone')).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Publish now' }))
    await waitFor(() => expect(saved.version).toBe(1))
    expect(await screen.findByRole('button', { name: 'All published' })).toBeDisabled()
  })

  it('blocks publishing until a problem is fixed', async () => {
    saved.draft = { global: { email: 'not-an-email' } }
    await openEditor()
    fireEvent.click(await screen.findByRole('button', { name: 'Publish' }, { timeout: 30000 }))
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
})
