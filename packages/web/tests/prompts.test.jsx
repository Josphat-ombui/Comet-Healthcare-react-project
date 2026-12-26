import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Engage from '../src/components/engage/Engage.jsx'
import { ContentProvider } from '../src/context/ContentContext.jsx'
import { DEFAULT_SITE_CONTENT } from '../src/content/index.js'
import { contentProblems, unsupportedClaims } from '../src/content/model.js'
import { DESIGNS, PALETTES, PROMPT_CHOICES, THEME_PALETTES, pickEntry, promptLook, promptTiming, sidesToTry } from '../src/lib/prompts.js'
import { PAGES } from '../src/pages/portal/editor/places.js'
import { ENQUIRY_TOPICS } from '../../shared/src/enquiries.js'

const { prompts } = DEFAULT_SITE_CONTENT.popups
const wait = (ms) => act(() => vi.advanceTimersByTime(ms))
const show = (path = '/') => render(<MemoryRouter initialEntries={[path]}><Engage /></MemoryRouter>)
const cards = () => document.querySelectorAll('.prompt')
const card = () => cards()[0]

const light = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [low, high] = [light(a), light(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

describe('the 20 cards', () => {
  it('are all different and can be published', () => {
    expect(prompts.items).toHaveLength(20)
    for (const key of ['design', 'title', 'body']) expect(new Set(prompts.items.map((item) => item[key])).size, key).toBe(20)
    expect(contentProblems(DEFAULT_SITE_CONTENT)).toEqual([])
    expect(unsupportedClaims(DEFAULT_SITE_CONTENT)).toEqual([])
  })

  it('use only choices and topics that exist', () => {
    for (const item of prompts.items) {
      for (const key of ['design', 'colours', 'side']) expect(PROMPT_CHOICES[key], item.title).toHaveProperty([item[key]])
    }
    for (const key of ['firstAfter', 'everyFrom', 'everyTo', 'stay', 'perVisit', 'order', 'entry']) expect(PROMPT_CHOICES[key]).toHaveProperty([prompts[key]])
  })

  it('lead to pages, people and topics that exist', () => {
    const { experts } = DEFAULT_SITE_CONTENT
    const people = experts.profiles.items.filter((person) => person.visible).map((person) => person.slug)
    const sections = { '/safety': ['report'], '/products': ['range', 'catalogue'], '/services': ['route'], '/contact': ['message'] }
    const pages = [...PAGES.map((page) => page.url), '/portal', ...people.map((slug) => `/book/${slug}`)]
    const { greeting } = DEFAULT_SITE_CONTENT.popups
    const links = [...prompts.items.flatMap((item) => [item.primary, item.secondary]), ...greeting.tips.map((tip) => tip.link), ...greeting.actions]
    for (const { label, to } of links) {
      expect(label).toBeTruthy()
      if (to.startsWith('https://')) continue
      const url = new URL(to, 'https://comet.test')
      expect(pages, to).toContain(url.pathname)
      if (url.hash) expect(sections[url.pathname], to).toContain(url.hash.slice(1))
      if (url.searchParams.has('topic')) expect(ENQUIRY_TOPICS.map(({ code }) => code), to).toContain(url.searchParams.get('topic'))
    }
  })

  it('offer the phone and the chat, but not for reports about safety', () => {
    for (const item of prompts.items) expect(item.help, item.title).toBe(!item.primary.to.startsWith('/safety') && !item.primary.to.includes('pv.pharmacyboard'))
  })

  it('have words that can be read in every set of colours', () => {
    for (const [name, { a, b, c, hi, tint, deep }] of Object.entries(PALETTES)) {
      for (const [ink, paper] of [[tint, a], [tint, b], [tint, c], [deep, hi], [deep, tint]]) {
        expect(contrast(ink, paper), `${name} ${ink} on ${paper}`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it('still show when a design, colour or number is unknown', () => {
    expect(promptLook({ design: 'gone', colours: 'gone' })).toEqual({ design: 'pulse', palette: PALETTES[DESIGNS.pulse.colours] })
    expect(promptTiming({ firstAfter: 'x', everyFrom: '0', everyTo: '10', stay: 'never', perVisit: '' })).toEqual({ firstAfter: 20_000, shortest: 10_000, longest: 20_000, stay: Infinity, perVisit: 6 })
    expect(sidesToTry('gone')).toHaveLength(4)
    expect(['pop', 'slide', 'fade']).toContain(pickEntry('gone'))
  })

  it('come from any side and in any way, unless one is chosen', () => {
    const many = (pick) => new Set(Array.from({ length: 200 }, pick))
    expect(many(() => sidesToTry('')[0]).size).toBe(4)
    expect(many(() => pickEntry('')).size).toBe(3)
    expect(many(() => sidesToTry('left')[0])).toEqual(new Set(['left']))
    expect(many(() => pickEntry('fade'))).toEqual(new Set(['fade']))
  })
})

describe('showing the cards', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    localStorage.setItem('comet.welcome', 'seen')
    sessionStorage.setItem('comet.greeting', '1')
    vi.useFakeTimers()
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  /** Runs the clock and returns when each card came and which it was. */
  const watch = (seconds) => {
    const came = []
    let last
    for (let second = 0; second < seconds; second += 1) {
      wait(1000)
      expect(cards().length).toBeLessThanOrEqual(1)
      if (card() && card() !== last) came.push({ second, design: card().dataset.design })
      last = card()
    }
    return came
  }

  it('wear the colours of the website', () => {
    show()
    for (let second = 0; second < 120 && !card(); second += 1) wait(1000)
    expect(card().style.getPropertyValue('--b')).toBe(THEME_PALETTES[DEFAULT_SITE_CONTENT.look.theme].b)
    expect(card().style.getPropertyValue('--hi')).toBe(THEME_PALETTES[DEFAULT_SITE_CONTENT.look.theme].hi)
  })

  it('come one at a time, leave by themselves and keep a changing distance', () => {
    show()
    wait(19_000)
    expect(cards()).toHaveLength(0)
    const came = watch(500)
    expect(came).toHaveLength(6)
    const pauses = came.slice(1).map(({ second }, i) => second - came[i].second - 20) // Each stays 20 seconds.
    expect(Math.min(...pauses)).toBeGreaterThanOrEqual(19)
    expect(Math.max(...pauses)).toBeLessThanOrEqual(63)
    expect(new Set(pauses).size).toBeGreaterThan(1)
  })

  it('stay while the visitor is on them, and close with the button or Escape', () => {
    show()
    wait(31_000)
    const [open] = cards()
    fireEvent.pointerEnter(open)
    wait(60_000)
    expect(card()).toBe(open)
    fireEvent.click(within(open).getByRole('button', { name: 'Close' }))
    wait(400)
    expect(cards()).toHaveLength(0)
    wait(61_000)
    if (!card()) wait(1000)
    fireEvent.keyDown(window, { key: 'Escape' })
    wait(400)
    expect(cards()).toHaveLength(0)
  })

  it('offer a call and open the chat, which stays away from pages with a form', async () => {
    HTMLDialogElement.prototype.show = function open() { this.open = true }
    const only = (path) => {
      const items = prompts.items.filter((item) => item.help).slice(0, 1)
      localStorage.setItem('comet.site', JSON.stringify({ popups: { prompts: { items } } }))
      return render(
        <ContentProvider><MemoryRouter initialEntries={[path]}><Engage /></MemoryRouter></ContentProvider>
      )
    }
    const page = only('/contact')
    wait(31_000)
    expect(within(card()).getByRole('link', { name: prompts.callLabel })).toHaveAttribute('href', 'tel:+254725519844')
    expect(within(card()).queryByRole('button', { name: prompts.askLabel })).toBeNull()
    page.unmount()
    only('/')
    wait(31_000)
    fireEvent.click(within(card()).getByRole('button', { name: prompts.askLabel }))
    expect(cards()).toHaveLength(0)
    vi.useRealTimers()
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
  })

  it('stop for good when the visitor asks, also on the next visit', () => {
    const visit = show()
    wait(31_000)
    fireEvent.click(screen.getByRole('button', { name: prompts.closeLabel }))
    wait(200_000)
    expect(cards()).toHaveLength(0)
    visit.unmount()
    sessionStorage.clear()
    show()
    wait(200_000)
    expect(cards()).toHaveLength(0)
  })

  const visits = (count, order) => Array.from({ length: count }, () => {
    if (order) localStorage.setItem('comet.site', JSON.stringify({ popups: { prompts: { order } } }))
    const page = render(<ContentProvider><MemoryRouter><Engage /></MemoryRouter></ContentProvider>)
    const came = watch(520).map(({ design }) => design)
    expect(came).toHaveLength(6)
    page.unmount()
    sessionStorage.clear()
    sessionStorage.setItem('comet.greeting', '1')
    return came
  })
  const [first, ...others] = prompts.items.map((item) => item.design)

  it('start every visit with the report card, then come at random, and none returns before all were met', () => {
    expect(prompts.items[0].primary.to).toBe('/safety#report')
    const came = visits(4)
    expect(came.map(([design]) => design)).toEqual([first, first, first, first])
    const rest = came.flatMap((visit) => visit.slice(1)).slice(0, 19)
    expect(new Set(rest).size).toBe(19)
    expect(rest).not.toEqual(others)
  })

  it('follow the list when that is chosen, and go on where the last visit stopped', () => {
    expect(visits(2, 'listed')).toEqual([[first, ...others.slice(0, 5)], [first, ...others.slice(5, 10)]])
  })

  it('can all come at random, and none returns before all 20 were met', () => {
    expect(new Set(visits(4, 'any').flat().slice(0, 20)).size).toBe(20)
  })

  it('let the report card come before the greeting', () => {
    sessionStorage.clear()
    show()
    wait(18_000)
    expect(document.querySelectorAll('[data-popup]')).toHaveLength(0)
    wait(13_000)
    expect(card().dataset.design).toBe(first)
    fireEvent.click(within(card()).getByRole('button', { name: 'Close' }))
    wait(400)
    wait(6000)
    expect(cards()).toHaveLength(0)
    expect(document.querySelectorAll('[data-popup]')).toHaveLength(1)
  })

  it('wait for the greeting and for someone who is typing', () => {
    sessionStorage.clear()
    sessionStorage.setItem('comet.prompts.visit', '1')
    show()
    wait(39_000)
    expect(cards()).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    const field = document.body.appendChild(document.createElement('input'))
    field.focus()
    wait(60_000)
    expect(cards()).toHaveLength(0)
    field.remove()
    wait(5000)
    expect(cards()).toHaveLength(1)
  })

  it.each(['/portal', '/login'])('leave %s alone', (path) => {
    show(path)
    wait(120_000)
    expect(cards()).toHaveLength(0)
  })

  describe('beside a form', () => {
    let field
    let box
    beforeEach(() => {
      const main = document.body.appendChild(document.createElement('main'))
      main.innerHTML = '<form><input><button type="button">Send</button></form>'
      field = main.querySelector('input')
      field.getBoundingClientRect = () => box
      // The window is 1000 by 800 and every card is 300 by 300.
      const place = { offsetWidth: () => 300, offsetHeight: () => 300, offsetTop: () => 400, offsetLeft: (side) => (side.endsWith('left') ? 20 : 680) }
      for (const [name, value] of Object.entries(place)) {
        vi.spyOn(HTMLElement.prototype, name, 'get').mockImplementation(function measure() { return value(this.dataset.side || '') })
      }
    })
    afterEach(() => {
      document.querySelector('main').remove()
      vi.restoreAllMocks()
    })
    const at = (left, right) => ({ left, right, top: 500, bottom: 540, width: right - left })

    it.each(['/contact', '/book', '/safety'])('come on %s, on the side that is free', (path) => {
      box = at(600, 900)
      show(path)
      wait(31_000)
      expect(card().dataset.side).toMatch(/left$/)
    })

    it('wait when there is no room, and leave when a field comes under them', () => {
      box = at(0, 1000)
      show('/contact')
      wait(60_000)
      expect(cards()).toHaveLength(0)
      expect(localStorage.getItem('comet.prompts')).toBeNull()
      box = at(400, 500)
      wait(5000)
      expect(cards()).toHaveLength(1)
      box = at(0, 1000)
      wait(300)
      wait(400)
      expect(cards()).toHaveLength(0)
    })

    it.each(['focusIn', 'click'])('go at the first %s in the form and stay away from that page', (use) => {
      box = at(400, 500)
      show('/contact')
      wait(31_000)
      expect(cards()).toHaveLength(1)
      fireEvent[use](field)
      expect(cards()).toHaveLength(0)
      wait(200_000)
      expect(cards()).toHaveLength(0)
    })
  })
})
