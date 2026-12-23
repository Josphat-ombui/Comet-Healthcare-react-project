import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ContactButton from '../src/components/engage/ContactButton.jsx'
import Engage from '../src/components/engage/Engage.jsx'
import ProductRange from '../src/components/ProductRange.jsx'
import { ContentProvider } from '../src/context/ContentContext.jsx'
import { DEFAULT_SITE_CONTENT } from '../src/content/index.js'

const { home, products, popups } = DEFAULT_SITE_CONTENT
// The welcome card comes only when the assistant does not say hello.
const noGreeting = { popups: { greeting: { visible: false } } }
const show = (path) => render(<ContentProvider><MemoryRouter initialEntries={[path]}><Engage /></MemoryRouter></ContentProvider>)
const wait = (ms) => act(() => vi.advanceTimersByTime(ms))
const card = () => screen.queryByRole('region', { name: popups.welcome.title })
const contactButton = () => screen.queryByRole('button', { name: popups.contact.buttonLabel })

describe('welcome card', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.setItem('comet.prompts.visit', '1') // The first pop-up card has been.
    localStorage.setItem('comet.site', JSON.stringify(noGreeting))
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline') }))
    vi.useFakeTimers()
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('appears once, after a while, and stays away after it is closed', () => {
    const first = show('/')
    wait(3000)
    expect(card()).toBeNull()
    wait(14_000)
    fireEvent.click(within(card()).getByRole('button', { name: 'Close' }))
    wait(300)
    expect(card()).toBeNull()

    first.unmount()
    show('/')
    wait(60_000)
    expect(card()).toBeNull()
  })

  it('closes with Escape', () => {
    show('/about')
    wait(17_000)
    expect(card()).not.toBeNull()
    fireEvent.keyDown(window, { key: 'Escape' })
    wait(300)
    expect(card()).toBeNull()
  })

  it('waits while someone is typing', () => {
    const field = document.body.appendChild(document.createElement('input'))
    field.focus()
    show('/')
    wait(20_000)
    expect(card()).toBeNull()
    field.remove()
    wait(5000)
    expect(card()).not.toBeNull()
  })

  it.each(['/contact', '/book/someone', '/portal/admin', '/login'])('leaves %s alone', (path) => {
    show(path)
    wait(60_000)
    expect(card()).toBeNull()
    expect(contactButton()).toBeNull()
    expect(screen.queryByRole('button', { name: popups.chat.buttonLabel || popups.chat.title })).toBeNull()
  })
})

describe('contact button', () => {
  afterEach(cleanup)

  it('opens every way to reach the company and closes with Escape', () => {
    render(<MemoryRouter><ContactButton content={popups.contact} /></MemoryRouter>)
    fireEvent.click(contactButton())
    expect(screen.getByRole('link', { name: /whatsapp/i })).toHaveAttribute('href', 'https://wa.me/254725519844')
    expect(screen.getByRole('link', { name: /call us/i })).toHaveAttribute('href', 'tel:+254725519844')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('link', { name: /whatsapp/i })).toBeNull()
    expect(contactButton()).toHaveFocus()
  })
})

describe('medicine popup', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal() { this.open = true }
    HTMLDialogElement.prototype.close = function close() {
      this.open = false
      this.dispatchEvent(new Event('close'))
    }
  })
  afterEach(cleanup)

  it('shows the details of the chosen medicine', () => {
    const [, medicine] = products.range.items
    render(<MemoryRouter><ProductRange compact content={home.range} items={products.range.items} link={home.range.link} /></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: new RegExp(medicine.name) }))
    const dialog = screen.getByRole('dialog', { name: medicine.name })
    expect(within(dialog).getByText(medicine.storage)).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
