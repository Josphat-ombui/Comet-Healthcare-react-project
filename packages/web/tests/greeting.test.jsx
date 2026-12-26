import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Engage from '../src/components/engage/Engage.jsx'
import { DEFAULT_SITE_CONTENT } from '../src/content/index.js'
import { contentProblems, unsupportedClaims } from '../src/content/model.js'
import { dayGreeting, pickTip } from '../src/lib/greeting.js'

const { chat, greeting } = DEFAULT_SITE_CONTENT.popups
const show = (path = '/') => render(<MemoryRouter initialEntries={[path]}><Engage /></MemoryRouter>)
const wait = (ms) => act(() => vi.advanceTimersByTime(ms))
const card = () => screen.queryByRole('region', { name: new RegExp(greeting.hello.slice(0, 20)) })

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  sessionStorage.setItem('comet.prompts.visit', '1') // The first card has been.
  HTMLDialogElement.prototype.show = function open() { this.open = true }
  HTMLDialogElement.prototype.close = function close() {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline') }))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('tips', () => {
  it('come by chance, and none returns before all were shown', () => {
    const round = () => greeting.tips.map(() => pickTip(greeting.tips).body)
    const first = round()
    const second = round()
    expect(new Set(first).size).toBe(greeting.tips.length)
    expect(new Set(second).size).toBe(greeting.tips.length)
    expect(first).not.toEqual(second)
    expect(pickTip([])).toBeNull()
  })

  it('claim nothing the company may not say', () => {
    expect(unsupportedClaims(greeting)).toEqual([])
    expect(contentProblems(DEFAULT_SITE_CONTENT)).toEqual([])
  })

  it('follow the time of day', () => {
    expect([8, 13, 20, 2].map((hour) => dayGreeting(greeting, new Date(2026, 0, 1, hour)))).toEqual(['Good morning', 'Good afternoon', 'Good evening', 'Good evening'])
  })
})

describe('the greeting', () => {
  it('comes once in a visit, before the other cards, and leaves by itself', () => {
    vi.useFakeTimers()
    const first = show()
    wait(6000)
    expect(card()).toHaveTextContent(greeting.question)
    wait(30_000)
    expect(document.querySelectorAll('.prompt')).toHaveLength(0)
    wait(11_000)
    wait(300)
    expect(card()).toBeNull()
    first.unmount()
    show('/about')
    wait(10_000)
    expect(card()).toBeNull()
  })

  it.each(['/contact', '/book', '/safety', '/portal', '/login'])('stays away from %s', (path) => {
    vi.useFakeTimers()
    show(path)
    wait(60_000)
    expect(card()).toBeNull()
  })

  it('leads to a request form, booking, the safety report and the phone', () => {
    vi.useFakeTimers()
    show()
    wait(6000)
    for (const { label, to } of greeting.actions) expect(within(card()).getByRole('link', { name: label })).toHaveAttribute('href', to)
    expect(within(card()).getByRole('link', { name: 'Call us' })).toHaveAttribute('href', 'tel:+254725519844')
    fireEvent.click(within(card()).getByRole('link', { name: greeting.actions[0].label }))
    wait(400)
    expect(card()).toBeNull()
  })

  it('opens the chat with the services, medicines and team, answered by the website itself', async () => {
    vi.useFakeTimers()
    show()
    wait(6000)
    vi.useRealTimers()
    fireEvent.click(within(card()).getByRole('button', { name: greeting.openLabel }))
    const dialog = await screen.findByRole('dialog', { name: chat.title })
    expect(card()).toBeNull()
    const [service] = DEFAULT_SITE_CONTENT.services.list.items
    expect(within(dialog).getByRole('button', { name: service.title })).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Pamol' }))
    expect(await within(dialog).findByText(/Relieves pain and fever/)).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('does not offer medicines to someone who is not well', async () => {
    show()
    fireEvent.click(screen.getByRole('button', { name: chat.buttonLabel }))
    const dialog = await screen.findByRole('dialog', { name: chat.title })
    fireEvent.change(within(dialog).getByRole('textbox'), { target: { value: 'not so well' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Send' }))
    expect(await within(dialog).findByText(greeting.unwellReply)).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: /Report a side effect/ })).toHaveAttribute('href', '/safety#report')
    expect(within(dialog).queryByRole('button', { name: 'Pamol' })).toBeNull()
  })
})
