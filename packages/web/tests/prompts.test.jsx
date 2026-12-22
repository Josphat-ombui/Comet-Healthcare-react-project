import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Engage from '../src/components/engage/Engage.jsx'
import { DEFAULT_SITE_CONTENT } from '../src/content/index.js'
import { contentProblems, unsupportedClaims } from '../src/content/model.js'
import { DESIGNS, PALETTES, PROMPT_CHOICES, promptLook, promptTiming } from '../src/lib/prompts.js'
import { ENQUIRY_TOPICS } from '../../shared/src/enquiries.js'

const { prompts } = DEFAULT_SITE_CONTENT.popups
const [first, second] = prompts.items
const wait = (ms) => act(() => vi.advanceTimersByTime(ms))
const show = (path = '/') => render(<MemoryRouter initialEntries={[path]}><Engage /></MemoryRouter>)
const card = (item) => screen.queryByRole('region', { name: item.title })
const cards = () => document.querySelectorAll('.prompt')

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
    expect(new Set(prompts.items.map((item) => promptLook(item).palette)).size).toBe(20)
    expect(contentProblems(DEFAULT_SITE_CONTENT)).toEqual([])
    expect(unsupportedClaims(DEFAULT_SITE_CONTENT)).toEqual([])
  })

  it('use only choices and topics that exist', () => {
    for (const item of prompts.items) {
      for (const key of ['design', 'colours', 'side']) expect(PROMPT_CHOICES[key], item.title).toHaveProperty([item[key]])
      const topic = item.secondary.to.match(/topic=(\w+)/)?.[1]
      if (topic) expect(ENQUIRY_TOPICS.map(({ code }) => code)).toContain(topic)
    }
    for (const key of ['firstAfter', 'every', 'stay', 'perVisit']) expect(PROMPT_CHOICES[key]).toHaveProperty([prompts[key]])
  })

  it('have words that can be read in every set of colours', () => {
    for (const [name, { a, b, c, hi, tint, deep }] of Object.entries(PALETTES)) {
      for (const [ink, paper] of [[tint, a], [tint, b], [tint, c], [deep, hi], [deep, tint]]) {
        expect(contrast(ink, paper), `${name} ${ink} on ${paper}`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it('still show when a design, colour or number is unknown', () => {
    expect(promptLook({ design: 'gone', colours: 'gone', side: '' }, 1)).toEqual({ design: 'pulse', side: 'bottom-left', palette: PALETTES[DESIGNS.pulse.colours] })
    expect(promptTiming({ firstAfter: 'x', every: '0', stay: 'never', perVisit: '' })).toEqual({ firstAfter: 20_000, every: 40_000, stay: Infinity, perVisit: 6 })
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

  it('come one at a time, leave by themselves and keep their distance', () => {
    show()
    wait(19_000)
    expect(cards()).toHaveLength(0)
    wait(1500)
    expect(card(first)).not.toBeNull()
    wait(20_000)
    wait(500)
    expect(cards()).toHaveLength(0)
    wait(38_000)
    expect(cards()).toHaveLength(0)
    wait(2500)
    expect(cards()).toHaveLength(1)
    expect(card(second)).not.toBeNull()
  })

  it('stay while the visitor is on them, and close with the button or Escape', () => {
    show()
    wait(20_500)
    fireEvent.pointerEnter(card(first))
    wait(60_000)
    fireEvent.click(within(card(first)).getByRole('button', { name: 'Close' }))
    wait(400)
    expect(cards()).toHaveLength(0)
    wait(41_000)
    expect(card(second)).not.toBeNull()
    fireEvent.keyDown(window, { key: 'Escape' })
    wait(400)
    expect(cards()).toHaveLength(0)
  })

  it('stop for good when the visitor asks, also on the next visit', () => {
    const visit = show()
    wait(20_500)
    fireEvent.click(screen.getByRole('button', { name: prompts.closeLabel }))
    wait(200_000)
    expect(cards()).toHaveLength(0)
    visit.unmount()
    sessionStorage.clear()
    show()
    wait(200_000)
    expect(cards()).toHaveLength(0)
  })

  it('show at most six in one visit and carry on from there next time', () => {
    const visit = show()
    const seen = new Set()
    for (let i = 0; i < 700; i += 1) {
      wait(1000)
      cards().forEach((element) => seen.add(element.dataset.design))
    }
    expect([...seen]).toEqual(prompts.items.slice(0, 6).map((item) => item.design))
    visit.unmount()
    sessionStorage.clear()
    sessionStorage.setItem('comet.greeting', '1')
    show()
    wait(25_000)
    expect(card(prompts.items[6])).not.toBeNull()
  })

  it('wait for the greeting and for someone who is typing', () => {
    sessionStorage.clear()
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

  it.each(['/contact', '/book', '/safety', '/portal', '/login'])('leave %s alone', (path) => {
    show(path)
    wait(120_000)
    expect(cards()).toHaveLength(0)
  })
})
