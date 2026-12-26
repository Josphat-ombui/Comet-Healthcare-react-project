// Everything a visitor reads must come from the website editor's content.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App.jsx'
import { DEFAULT_SITE_CONTENT as D } from '../src/content/index.js'
import { contentLeaves, contentProblems, diffContent, getAt, resolveContent, setAt } from '../src/content/model.js'
import { DRAWING_NAMES } from '../src/lib/drawings.js'
import { DRAWINGS } from '../src/components/art/ScienceArt.jsx'
import { fieldChoices, isHiddenField } from '../src/pages/portal/editor/places.js'
import { answer, fillIn } from '../../shared/src/assistant.js'

afterEach(() => { cleanup(); vi.unstubAllGlobals(); localStorage.clear() })

const NOT_WORDS = /(?:^|\.)(?:to|slug|image|secondaryImage|logo|focus|specialist|person|rating|theme|facebook|x|linkedin|instagram|youtube|tiktok|booking\w+)$|^layout|^look/
const URLS = [
  '/', '/about', '/services', '/products', '/people', '/team', '/our-purpose', '/mission', '/culture', '/science', '/testimonials',
  '/book', '/contact', '/safety', '/login', '/register', '/forgot-password', '/reset-password', `/people/${D.experts.profiles.items[0].slug}`,
]
// The answers of the safety report and the rule for passwords: the system sorts and checks by them.
const FIXED = ['A side effect or other harm', 'A problem with the product itself', 'Both', 'At least 12 characters, with upper and lower case letters, a number and a symbol.', 'Leave this empty', 'Mon 09:00–16:00']

let marked = D
for (const [path, value] of contentLeaves(D)) {
  if (typeof value === 'string' && !NOT_WORDS.test(path) && !isHiddenField(path) && !fieldChoices(path)) marked = setAt(marked, path, `${value}§`)
}

const serve = (changes) => vi.stubGlobal('fetch', async (input) => {
  const url = String(input)
  const reply = (data) => ({ ok: true, status: 200, json: async () => data })
  if (url.endsWith('/content/site')) return reply({ changes, version: 1 })
  if (/\/providers\/[\w-]+$/.test(url)) return reply({ provider: { slug: url.split('/').pop(), name: 'x', id: '1' }, schedules: [{ dayOfWeek: 1, startTime: '09:00', endTime: '16:00' }] })
  throw new TypeError('offline')
})
const open = async (url) => {
  const { container } = render(<MemoryRouter initialEntries={[url]}><App /></MemoryRouter>)
  await waitFor(() => expect(container.querySelector('main h1')).toBeTruthy(), { timeout: 20000 })
  return container
}

describe('every page', () => {
  it.each(URLS)('shows no words on %s that the editor cannot change', async (url) => {
    serve(diffContent(marked))
    const page = await open(url)
    const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT)
    const lost = []
    while (walker.nextNode()) {
      const words = walker.currentNode.data.trim()
      const holder = walker.currentNode.parentElement
      if (!/[a-z]/i.test(words) || words.includes('§') || FIXED.includes(words) || holder.closest('svg, .sr-only, .art-name, [href="#main-content"]')) continue
      // Words next to a changed one in the same line, such as the two halves of an email address or a title with a coloured part.
      if (holder.textContent.includes('§')) continue
      lost.push(words)
    }
    for (const box of page.querySelectorAll('main [placeholder]')) if (/[a-z]/i.test(box.placeholder) && !box.placeholder.includes('§')) lost.push(box.placeholder)
    expect(lost).toEqual([])
  }, 30000)

  it('draws only what the editor chose', async () => {
    let bare = D
    for (const [path] of contentLeaves(D)) if (/\.art2?$/.test(path)) bare = setAt(bare, path, 'none')
    serve(diffContent(bare))
    for (const url of ['/', '/services', '/science', '/contact', '/login']) {
      expect((await open(url)).querySelectorAll('[data-art]'), url).toHaveLength(0)
      cleanup()
    }
    expect(Object.keys(DRAWINGS).filter((name) => !DRAWING_NAMES[name])).toEqual([])
  }, 30000)
})

describe('what was saved before', () => {
  // The shape of content that was published before drawings, backgrounds and booking hours could be chosen.
  const before = (item, ...added) => Object.fromEntries(Object.entries(item).filter(([key]) => !added.includes(key)))
  const saved = {
    look: { theme: 'own-1', profiles: [{ id: 'own-1', name: 'Mine', base: 'logo', page: '#0C66C7', accent: '#AFC150' }] },
    services: { list: { items: D.services.list.items.slice(0, 2).map((item) => ({ ...before(item, 'art'), title: `${item.title}, our way` })) } },
    experts: { profiles: { items: D.experts.profiles.items.slice(0, 3).map((item) => ({ ...before(item, 'bookingDays', 'bookingFrom', 'bookingUntil'), title: 'Published title' })) } },
    popups: { greeting: { hello: 'Karibu Comet.' }, prompts: { stay: '30' } },
  }

  it('still shows, and nothing of it is lost when the editor saves again', async () => {
    const site = resolveContent(saved)
    const kept = diffContent(site)
    for (const [path, value] of contentLeaves(saved)) expect(getAt(kept, path), path).toEqual(value)
    expect(contentProblems(site)).toEqual([])
    serve(saved)
    const page = await open('/services')
    for (const { title } of saved.services.list.items) expect(page).toHaveTextContent(title)
    // Drawings that nobody chose are still found by name.
    expect(page.querySelectorAll('#services-list [data-art], main [data-art]').length).toBeGreaterThan(0)
  }, 30000)
})

describe('rules before publishing', () => {
  const problems = (path, value) => contentProblems(setAt(D, path, value)).map((problem) => problem.path)

  it('keeps every form usable', () => {
    expect(contentProblems(D)).toEqual([])
    expect(problems('contact.details.fields.name.label', ' ')).toEqual(['contact.details.fields.name.label'])
    expect(problems('safety.form.sendLabel', '')).toEqual(['safety.form.sendLabel'])
    expect(problems('contact.details.fields.name.placeholder', '')).toEqual([])
    expect(problems('global.socials.instagram', 'not a link')).toEqual(['global.socials.instagram'])
  })

  it('checks booking hours', () => {
    const at = 'experts.profiles.items.0'
    const hours = (bookingDays, bookingFrom, bookingUntil) => problems(at, { ...D.experts.profiles.items[0], bookingDays, bookingFrom, bookingUntil })
    expect(hours('1,3', '08:30', '15:00')).toEqual([])
    for (const wrong of [['', '08:30', '15:00'], ['1', '16:00', '09:00'], ['1', '', '09:00'], ['9', '08:00', '09:00']]) expect(hours(...wrong)).toEqual([`${at}.bookingDays`])
  })
})

describe('chat replies', () => {
  it('use the words of the editor and leave out facts nobody gave', () => {
    const site = setAt(setAt(D, 'popups.replies.number', 'Ring {phone}, or WhatsApp {whatsapp}.'), 'global.phone', '+254 711 000 000')
    expect(answer(site, 'what is your phone number?').text).toBe(`Ring +254 711 000 000, or WhatsApp ${D.global.whatsapp}.`)
    expect(answer(setAt(site, 'global.whatsapp', ''), 'what is your phone number?').text).toBe('Ring +254 711 000 000.')
    expect(fillIn('Call {phone} ({hours}). Post: {post}. Bye.', { phone: '1', hours: '', post: '' })).toBe('Call 1. Bye.')
  })
})
