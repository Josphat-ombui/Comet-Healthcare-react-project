import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App.jsx'

let open, answer, sent

beforeEach(() => {
  open = true
  sent = []
  answer = { status: 201, body: { reference: 'SAF-TEST2345', priority: 0, notified: true, emailed: false } }
  vi.stubGlobal('fetch', vi.fn(async (url, options = {}) => {
    const reply = (status, body) => ({ ok: status < 400, status, json: async () => body })
    if (!String(url).endsWith('/api/safety-reports')) return reply(503, { error: 'offline' })
    if (options.method !== 'POST') return reply(200, { open })
    sent.push(JSON.parse(options.body))
    return reply(answer.status, answer.body)
  }))
  Element.prototype.scrollIntoView = vi.fn()
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

async function show() {
  render(<MemoryRouter initialEntries={['/safety']}><App /></MemoryRouter>)
  await screen.findByRole('heading', { level: 1, name: /report a side effect/i }, { timeout: 30000 })
  return within(document.getElementById('main-content'))
}
const type = (page, label, value) => fireEvent.change(page.getByLabelText(label), { target: { value } })

describe('side effect and product problem page', () => {
  it('asks only what fits the kind of report', async () => {
    const page = await show()
    expect(page.queryByLabelText(/batch number/i)).toBeNull()
    fireEvent.click(page.getByLabelText('A problem with the product itself'))
    expect(page.getByLabelText(/batch number/i)).toBeInTheDocument()
    expect(page.queryByLabelText(/other medicines/i)).toBeNull()
    fireEvent.click(page.getByLabelText('A side effect or other harm'))
    expect(page.getByLabelText(/other medicines/i)).toBeInTheDocument()
    expect(page.queryByText('What kind of problem is it?')).toBeNull()
  })

  it('treats “None of these” and serious answers as opposites', async () => {
    const page = await show()
    fireEvent.click(page.getByLabelText('A side effect or other harm'))
    fireEvent.click(page.getByLabelText('None of these'))
    fireEvent.click(page.getByLabelText('The person died'))
    expect(page.getByLabelText('None of these')).not.toBeChecked()
    fireEvent.click(page.getByLabelText('None of these'))
    expect(page.getByLabelText('The person died')).not.toBeChecked()
  })

  it('shows the reference, and asks for a call when the case is serious', async () => {
    answer.body = { ...answer.body, priority: 2 }
    const page = await show()
    fireEvent.click(page.getByLabelText('A side effect or other harm'))
    type(page, /product name/i, 'Pamol')
    fireEvent.click(page.getByLabelText('The person died'))
    fireEvent.click(page.getByRole('button', { name: /send report/i }))
    expect(await page.findByText('SAF-TEST2345')).toBeInTheDocument()
    expect(page.getByText('Please contact us now as well')).toBeInTheDocument()
    expect(sent[0]).toMatchObject({ about: 'ADVERSE_EVENT', productName: 'Pamol', seriousness: ['DEATH'] })
  })

  it('keeps what was written when sending fails, and never says it was received', async () => {
    answer = { status: 500, body: { error: 'Something went wrong' } }
    const page = await show()
    fireEvent.click(page.getByLabelText('A side effect or other harm'))
    type(page, /product name/i, 'Pamol')
    fireEvent.click(page.getByRole('button', { name: /send report/i }))
    expect(await page.findByText('Your report was not sent.')).toBeInTheDocument()
    expect(page.getByLabelText(/product name/i)).toHaveValue('Pamol')
    expect(page.queryByText('Thank you. Your report is saved.')).toBeNull()
  })

  it('moves to the first answer that needs attention', async () => {
    answer = { status: 400, body: { error: 'x', issues: [{ path: 'consent', message: 'Please tick' }, { path: 'productName', message: 'Enter the name' }] } }
    const page = await show()
    fireEvent.click(page.getByLabelText('A side effect or other harm'))
    fireEvent.click(page.getByRole('button', { name: /send report/i }))
    expect(await page.findByText('Enter the name')).toBeInTheDocument()
    expect(page.getByLabelText(/product name/i)).toHaveFocus()
  })

  it('shows no form and no unconfirmed address until reports can be received', async () => {
    open = false
    const page = await show()
    expect(await page.findByText('The online form is not open yet')).toBeInTheDocument()
    expect(page.queryByRole('button', { name: /send report/i })).toBeNull()
    expect(page.queryByText('pv@comethealthcares.com')).toBeNull()
    expect(page.getAllByText('info@comethealthcares.com').length).toBeGreaterThan(0)
  })
})
