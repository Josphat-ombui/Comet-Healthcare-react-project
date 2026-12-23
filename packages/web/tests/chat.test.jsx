import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Engage from '../src/components/engage/Engage.jsx'
import { DEFAULT_SITE_CONTENT } from '../src/content/index.js'
import { ENQUIRY_TOPICS } from '../../shared/src/enquiries.js'

const { chat } = DEFAULT_SITE_CONTENT.popups
const recipients = {
  topics: ENQUIRY_TOPICS.map(({ code, label }) => ({ code, label, recipient: { code: `${code}-owner`, name: `Owner of ${code}`, title: '' } })),
  people: [],
}
let calls
const json = (status, data) => ({ ok: status < 400, status, json: async () => data })
const sent = (path) => calls.filter((call) => call.path === path).map((call) => call.body)

const open = async () => {
  render(<MemoryRouter initialEntries={['/']}><Engage /></MemoryRouter>)
  fireEvent.click(screen.getByRole('button', { name: chat.buttonLabel }))
  return screen.findByRole('dialog', { name: chat.title })
}
const ask = (text) => {
  fireEvent.change(screen.getByLabelText(chat.placeholder), { target: { value: text } })
  fireEvent.click(screen.getByRole('button', { name: 'Send' }))
}
const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

beforeEach(() => {
  sessionStorage.clear()
  localStorage.setItem('comet.welcome', 'seen')
  calls = []
  HTMLDialogElement.prototype.show = function show() { this.open = true }
  HTMLDialogElement.prototype.close = function close() {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
  vi.stubGlobal('fetch', vi.fn(async (url, { body } = {}) => {
    const path = url.replace('/api', '')
    calls.push({ path, body: body && JSON.parse(body) })
    if (path === '/inquiries/recipients') return json(200, recipients)
    if (path === '/inquiries') return json(201, { reference: 'ENQ-TEST2345', recipient: { name: 'Owner of catalogue' }, emailed: true })
    return json(200, { reply: null })
  }))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('the chat', () => {
  it('answers from the website, keeps the conversation and closes with Escape', async () => {
    const dialog = await open()
    ask('What is Pamol for?')
    expect(await within(dialog).findByText(/Relieves pain and fever/)).toBeInTheDocument()
    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: chat.buttonLabel })).toHaveFocus()

    cleanup()
    await open()
    expect(screen.getByText(/Relieves pain and fever/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Clear this chat' }))
    expect(screen.queryByText(/Relieves pain and fever/)).toBeNull()
  })

  it('leads side effects to the report form and keeps those words in the browser', async () => {
    const dialog = await open()
    ask('I felt dizzy after taking Zorafen')
    expect(await within(dialog).findByRole('link', { name: /Report it to us/ })).toHaveAttribute('href', '/safety#report')
    ask('Do you sell syrups?')
    await waitFor(() => expect(within(dialog).getAllByText('Assistant:')).toHaveLength(5))
    expect(JSON.stringify(calls)).not.toMatch(/dizzy/)
  })

  it('sends a message to the department of the question, with what was asked before', async () => {
    const dialog = await open()
    ask('I felt sick after taking Pamol')
    await within(dialog).findByRole('link', { name: /Report it to us/ })
    ask('How much is a carton of Pamol?')
    await within(dialog).findByText(/Prices and pack sizes/)
    const [offer] = within(dialog).getAllByRole('button', { name: chat.messageLabel })
    fireEvent.click(offer)
    expect(screen.getByLabelText('Department')).toHaveValue('catalogue')
    expect(screen.getByText(/Your privacy matters to us/)).toBeInTheDocument()
    expect(screen.queryByText(/Owner of catalogue/)).not.toBeInTheDocument()
    type(/^Message/, 'Please quote 20 cartons of Pamol.')
    type(/^Your name/, 'Amina Visitor')
    type(/^Email address/, 'amina@example.test')
    fireEvent.click(screen.getByRole('button', { name: /Send message/ }))
    expect(await screen.findByText(/ENQ-TEST2345/)).toHaveTextContent('Owner of catalogue')
    const [message] = sent('/inquiries')
    expect(message).toMatchObject({ topic: 'catalogue', name: 'Amina Visitor', email: 'amina@example.test' })
    expect(message.message).toContain('Please quote 20 cartons of Pamol.')
    expect(message.message).toContain('- How much is a carton of Pamol?')
    expect(message.message).not.toMatch(/sick/)
  })

  it('asks first when the message itself is about a side effect', async () => {
    await open()
    fireEvent.click(screen.getAllByRole('button', { name: chat.messageLabel }).at(-1))
    type(/^Message/, 'My son got a rash after the syrup')
    type(/^Your name/, 'Amina Visitor')
    type(/^Email address/, 'amina@example.test')
    fireEvent.click(screen.getByRole('button', { name: /Send message/ }))
    expect(screen.getByRole('link', { name: 'use the report form' })).toHaveAttribute('href', '/safety#report')
    expect(sent('/inquiries')).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: /It is not/ }))
    await waitFor(() => expect(sent('/inquiries')).toHaveLength(1))
  })
})
