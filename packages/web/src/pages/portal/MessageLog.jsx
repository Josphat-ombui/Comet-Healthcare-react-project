// Where each website message is and whether its emails went out. Administrators
// do not see who wrote a message or what it says.

import { useCallback, useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { api } from '../../lib/api.js'
import { useToast } from '../../context/ToastContext.jsx'
import Alert, { Spinner } from '../../components/ui/Alert.jsx'
import Badge, { EMAIL_TONE } from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import Modal from '../../components/ui/Modal.jsx'
import { MessageDetail } from './PrivateInbox.jsx'

const EMAIL_LABEL = { SENT: 'sent', PENDING: 'waiting', FAILED: 'failed', CANCELLED: 'not needed' }

function OpenMessage({ row, onClose }) {
  const [item, setItem] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function open() {
    setBusy(true)
    setError('')
    try {
      setItem((await api.get(`/inquiries/${row.id}`)).item)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={item ? item.subject || item.topic : `Open ${row.reference}?`}
      labelledBy="open-message-title"
      footer={!item && (
        <>
          <Button variant="outline" onClick={onClose}>Leave it private</Button>
          <Button onClick={open} loading={busy} disabled={busy}>Open and log</Button>
        </>
      )}
    >
      {error && <Alert type="error" className="mb-4">{error}</Alert>}
      {item ? <MessageDetail item={item} /> : (
        <p className="text-sm leading-relaxed text-slate">This is a private message to {row.recipient?.name}. Your name, the time and this reference will be written to the audit log.</p>
      )}
    </Modal>
  )
}

export default function MessageLog() {
  const { push } = useToast()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [opening, setOpening] = useState(null)
  const [retrying, setRetrying] = useState('')

  const load = useCallback((q) => api.get(`/admin/inquiries${q ? `?q=${encodeURIComponent(q)}` : ''}`)
    .then((res) => { setData(res); setError('') })
    .catch((err) => setError(err.message)), [])

  useEffect(() => {
    const timer = setTimeout(() => load(query.trim()), query ? 250 : 0)
    return () => clearTimeout(timer)
  }, [load, query])

  async function retry(id) {
    setRetrying(id)
    try {
      const { item } = await api.post(`/admin/emails/${id}/retry`)
      push(item.status === 'SENT' ? 'Email sent' : `Email is still ${EMAIL_LABEL[item.status]}`, item.status === 'SENT' ? 'success' : 'info')
      await load(query.trim())
    } catch (err) {
      push(err.message, 'error')
    } finally {
      setRetrying('')
    }
  }

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-mist p-5">
        <div className="relative w-full sm:w-72">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate" aria-hidden="true" />
          <input className="input pl-10" placeholder="Search by reference" aria-label="Search messages by reference" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <p className="mt-3 text-sm text-slate">Messages are private to the person they were sent to. This log shows where each one is and whether its emails went out.</p>
      </div>
      {error && <Alert type="error" className="m-5">{error}</Alert>}
      {!data && !error && <div className="p-8 text-center"><Spinner label="Loading messages…" /></div>}
      {data && data.items.length === 0 && <p className="py-12 text-center text-sm text-slate">No messages found.</p>}
      <ul className="divide-y divide-mist/70">
        {data?.items.map((row) => (
          <li key={row.id} className="grid gap-3 p-4 sm:p-5 md:grid-cols-[1fr_1fr_auto] md:items-center">
            <div>
              <p className="text-sm font-semibold text-ink">{row.reference}</p>
              <p className="text-xs text-slate">{row.topic} · {new Date(row.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</p>
            </div>
            <p className="text-sm text-ink">With {row.recipient?.name || 'nobody'}{row.transfers > 0 && <span className="text-xs text-slate"> · passed on {row.transfers === 1 ? 'once' : `${row.transfers} times`}</span>}</p>
            <div className="flex flex-wrap items-center gap-2">
              {row.emails.map((email) => (
                <span key={email.id} className="inline-flex items-center gap-1">
                  <Badge tone={EMAIL_TONE[email.status]}>{email.kind === 'INQUIRY_VISITOR' ? 'Confirmation' : 'Email'} {EMAIL_LABEL[email.status]}</Badge>
                  {(email.status === 'FAILED' || (email.status === 'PENDING' && email.attempts > 0)) && (
                    <Button variant="ghost" size="sm" loading={retrying === email.id} disabled={!!retrying} title={email.lastError || undefined} onClick={() => retry(email.id)}>Retry</Button>
                  )}
                </span>
              ))}
              {data.canOpen && <Button variant="outline" size="sm" onClick={() => setOpening(row)} aria-label={`Open ${row.reference}`}>Open</Button>}
            </div>
          </li>
        ))}
      </ul>
      {opening && <OpenMessage row={opening} onClose={() => setOpening(null)} />}
    </div>
  )
}
