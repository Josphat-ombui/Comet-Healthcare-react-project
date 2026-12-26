import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from '../src/App.jsx'

afterEach(() => vi.unstubAllGlobals())

it('takes people to the first refused answer and shows the message beside the button', async () => {
  const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
  vi.stubGlobal('fetch', vi.fn(async (url, options = {}) => (options.method === 'POST' && /\/inquiries$/.test(url)
    ? json(400, { error: 'Please check the marked answers.', issues: [{ path: 'email', message: 'Enter a valid email' }] })
    : json(404, {}))))
  render(<MemoryRouter initialEntries={['/contact']}><App /></MemoryRouter>)
  const button = await screen.findByRole('button', { name: /send message/i }, { timeout: 5000 })
  fireEvent.click(button)
  await waitFor(() => expect(screen.getByRole('textbox', { name: /email address/i })).toHaveFocus())
  expect(button.previousElementSibling).toHaveTextContent('Please check the marked answers.')
})
