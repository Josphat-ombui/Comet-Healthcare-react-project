import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ToastProvider } from '../src/context/ToastContext.jsx'
import Mailbox from '../src/pages/portal/mail/Mailbox.jsx'
import { cleanHtml, forward, htmlToText, newEmail, parsePeople, replyTo } from '../src/pages/portal/mail/mail.js'

const account = {
  available: true, connected: true, address: 'qa@comet.test', name: 'George', signature: 'George\nQuality', maxAttachmentBytes: 1000,
  colleagues: [{ name: 'Bramwel Wambua', title: 'Quality Control Manager', address: 'qc@comet.test' }],
}
const person = (address, name = '') => ({ name, address })
const email = {
  folder: 'INBOX', uid: 7, subject: 'Order', date: '2026-12-22T05:00:00Z', text: 'Line one\nLine two', html: '',
  from: [person('grace@buyer.test', 'Grace')], replyTo: [], to: [person('QA@comet.test'), person('qc@comet.test')], cc: [person('boss@buyer.test')], bcc: [],
  attachments: [{ part: '2', name: 'order.pdf', size: 10, type: 'application/pdf', contentId: null }],
}
const addresses = (list) => list.map((item) => item.address)

describe('email helpers', () => {
  it('reads recipients and keeps what is not an address', () => {
    expect(parsePeople('"Ann B" <ann@x.com>; ben@x.com, nonsense')).toEqual({
      found: [person('ann@x.com', 'Ann B'), person('ben@x.com')], left: 'nonsense',
    })
  })

  it('replies to the sender only, and to everyone except yourself on Reply all', () => {
    const one = replyTo(email, account, false)
    expect([addresses(one.to), one.cc, one.subject]).toEqual([['grace@buyer.test'], [], 'Re: Order'])
    expect(one.text).toContain('Grace wrote:\n> Line one\n> Line two')
    const all = replyTo(email, account, true)
    expect(addresses(all.cc)).toEqual(['qc@comet.test', 'boss@buyer.test'])
    expect(replyTo({ ...email, subject: 'RE: Order' }, account, false).subject).toBe('RE: Order')
  })

  it('answers a sent email to its recipients', () => {
    expect(addresses(replyTo({ ...email, from: [person('qa@comet.test')], to: [person('grace@buyer.test')] }, account, false).to)).toEqual(['grace@buyer.test'])
  })

  it('forwards the text and the files, and never fills in a recipient', () => {
    const mail = forward(email, account)
    expect(mail.to).toEqual([])
    expect(mail.attachments[0].source).toEqual({ folder: 'INBOX', uid: 7, part: '2' })
    expect(mail.text).toContain('From: Grace <grace@buyer.test>')
  })

  it('puts the signature above a quoted message', () => {
    expect(newEmail(account, { quote: '> Hi' }).text).toBe('\n\nGeorge\nQuality\n\n> Hi')
  })

  it('removes scripts, forms and outside pictures from an email', () => {
    const { page, blocked } = cleanHtml('<meta http-equiv="refresh" content="0;url=https://x.test"><script>bad()</script><form action="https://x.test"><input></form><p onclick="bad()">Hi</p><a href="javascript:bad()">a</a><img src="https://track.test/p.png"><div style="background:url(https://track.test/b.png)">b</div>')
    expect(blocked).toBe(true)
    expect(page).not.toMatch(/bad\(|<form|refresh|track\.test/)
    expect(page).toContain("default-src 'none'")
    expect(cleanHtml('<img src="https://a.test/p.png">', { showImages: true }).page).toContain('src="https://a.test/p.png"')
    expect(cleanHtml('<img src="cid:logo">', { pictures: { logo: 'blob:1' } }).page).toContain('src="blob:1"')
  })

  it('turns web-formatted text into lines', () => {
    expect(htmlToText('<style>p{}</style><p>One</p><p>Two<br>Three</p>')).toBe('One\nTwo\nThree')
  })
})

describe('Mailbox', () => {
  let calls
  let status
  beforeEach(() => {
    calls = []
    status = account
    const list = {
      folders: [{ path: 'INBOX', role: 'inbox', name: 'Inbox', unread: 1, total: 1 }, { path: 'Drafts', role: 'drafts', name: 'Drafts', unread: 0, total: 0 }],
      folder: 'INBOX', page: 1, pageSize: 25, total: 1,
      items: [{ uid: 7, subject: 'Order', from: email.from, to: email.to, date: email.date, read: false, starred: false, answered: false, files: 1 }],
    }
    vi.stubGlobal('fetch', vi.fn(async (url, { method = 'GET', body } = {}) => {
      calls.push([method, url, body && JSON.parse(body)])
      const data = url === '/api/mail' ? status
        : url === '/api/mail/connection' ? account
          : url === '/api/mail/list' ? list
            : url === '/api/mail/send' ? { sent: true, refused: [] }
              : url.startsWith('/api/mail/message?') ? { item: email } : { ok: true }
      return { ok: true, status: 200, json: async () => data }
    }))
  })
  afterEach(() => { cleanup(); vi.unstubAllGlobals() })
  const show = () => render(<MemoryRouter><ToastProvider><Mailbox onUnread={() => {}} /></ToastProvider></MemoryRouter>)

  it('asks for the mailbox password once, then opens the inbox', async () => {
    status = { ...account, connected: false }
    show()
    fireEvent.change(await screen.findByLabelText('Mailbox password'), { target: { value: 'secret' } })
    fireEvent.click(screen.getByRole('button', { name: 'Open my email' }))
    expect(await screen.findByText('Grace')).toBeInTheDocument()
    expect(calls).toContainEqual(['PUT', '/api/mail/connection', { password: 'secret' }])
  })

  it('says why when a saved password has to be entered again', async () => {
    status = { ...account, connected: false, reconnect: true }
    show()
    expect(await screen.findByRole('heading', { name: 'Enter your mailbox password again' })).toBeInTheDocument()
    expect(screen.getByText(/Your emails are safe in your mailbox/)).toBeInTheDocument()
    expect(screen.getByLabelText('Mailbox password')).toBeInTheDocument()
  })

  it('opens an email and sends a reply to its sender only', async () => {
    show()
    fireEvent.click((await screen.findByText('Grace')).closest('button'))
    expect(await screen.findByText(/Line one/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Reply' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Send' }))
    await waitFor(() => expect(calls.some(([, url]) => url === '/api/mail/send')).toBe(true))
    const [, , sent] = calls.find(([, url]) => url === '/api/mail/send')
    expect([addresses(sent.to), sent.cc, sent.bcc]).toEqual([['grace@buyer.test'], [], []])
    expect(sent.original).toEqual({ folder: 'INBOX', uid: 7, mode: 'reply' })
    expect(sent.sendKey).toMatch(/^[0-9a-f-]{36}$/)
  })

  it('suggests colleagues, and cannot send without a recipient', async () => {
    show()
    await screen.findByText('Grace')
    fireEvent.click(screen.getAllByRole('button', { name: 'New email' })[0])
    expect(await screen.findByRole('button', { name: 'Send' })).toBeDisabled()
    const to = screen.getByRole('combobox', { name: 'To' })
    fireEvent.change(to, { target: { value: 'control' } })
    fireEvent.click(screen.getByRole('option', { name: /Bramwel Wambua/ }))
    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled()
    fireEvent.change(to, { target: { value: 'not-an-address' } })
    fireEvent.blur(to)
    expect(screen.getByRole('alert')).toHaveTextContent('not a full email address')
  })
})
