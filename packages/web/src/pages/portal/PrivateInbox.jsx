// Messages and consultations addressed to the signed-in person, and nobody else.

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Forward, Inbox, Lock, Mail, Phone, RefreshCw } from 'lucide-react'
import { api } from '../../lib/api.js'
import { prettyDate } from '../../lib/dates.js'
import { PRIORITY, SAFETY_INBOX } from '../../../../shared/src/safety.js'
import { recipientLabel } from '../../components/RecipientNote.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import Alert from '../../components/ui/Alert.jsx'
import Badge, { APPOINTMENT_TONE, INQUIRY_TONE } from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import { Field, Select } from '../../components/ui/Field.jsx'
import Modal from '../../components/ui/Modal.jsx'
import { SkeletonBlock } from '../../components/ui/SmartImage.jsx'

const FILTERS = [['', 'All'], ['NEW', 'New'], ['REVIEWED', 'Answered'], ['ARCHIVED', 'Archived']]
const STATUS_LABEL = { NEW: 'New', REVIEWED: 'Answered', ARCHIVED: 'Archived' }
const NEXT_BOOKING_STATUS = {
  SCHEDULED: [['CONFIRMED', 'Confirm'], ['CANCELLED', 'Cancel']],
  CONFIRMED: [['COMPLETED', 'Mark completed'], ['CANCELLED', 'Cancel']],
}

const when = (iso) => new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

/** The email that answers a message. A safety report's details stay out of it. */
function answerTo(item) {
  const to = [{ name: item.name || '', address: item.email }]
  if (item.safety) return { to, subject: `Your report ${item.reference}` }
  const quote = `On ${when(item.createdAt)}, ${item.name} wrote:\n${item.message.split('\n').map((line) => `> ${line}`).join('\n')}`
  return { to, subject: `Re: ${item.subject || item.topic} (${item.reference})`, quote }
}

const isUrgent = (item) => item.safety?.priority > PRIORITY.ROUTINE
const nairobi = (iso) => new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Nairobi' })

/** New fatal cases first, then new serious ones, then everything by date. */
const byUrgency = (items) => {
  const rank = (item) => (item.status === 'NEW' ? item.safety?.priority || 0 : 0)
  return [...items].sort((a, b) => rank(b) - rank(a))
}

function UrgencyBadge({ item }) {
  if (!isUrgent(item)) return null
  return item.safety.reportBy
    ? <Badge tone="danger">Fatal: Board by {nairobi(item.safety.reportBy)}</Badge>
    : <Badge tone="warning">Serious</Badge>
}

function SafetyDetail({ safety }) {
  return (
    <>
      {safety.reportBy && (
        <Alert type="error" title="A death was reported" className="mt-5">
          The Pharmacy and Poisons Board must have this case by {nairobi(safety.reportBy)}, East Africa Time.
        </Alert>
      )}
      {safety.sections.map((section) => (
        <section key={section.title} className="mt-5 border-t border-mist pt-5">
          <h4 className="font-heading font-semibold text-ink">{section.title}</h4>
          <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            {section.rows.map(([label, value]) => (
              <div key={label} className={value.length > 60 ? 'sm:col-span-2' : ''}>
                <dt className="text-xs text-slate">{label}</dt>
                <dd className={`whitespace-pre-wrap break-words ${value === 'Not given' ? 'font-semibold text-warning' : 'text-ink'}`}>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </>
  )
}

export function MessageDetail({ item, children }) {
  return (
    <>
      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <div><dt className="text-xs text-slate">From</dt><dd className="font-semibold text-ink">{item.name}{item.company ? `, ${item.company}` : ''}</dd></div>
        <div><dt className="text-xs text-slate">Received</dt><dd className="text-ink">{when(item.createdAt)}</dd></div>
        {item.email && <div className="min-w-0"><dt className="text-xs text-slate">Email</dt><dd><a href={`mailto:${item.email}`} className="break-all font-semibold text-primary hover:underline">{item.email}</a></dd></div>}
        {item.phone && <div><dt className="text-xs text-slate">Phone</dt><dd><a href={`tel:${item.phone}`} className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"><Phone size={13} aria-hidden="true" />{item.phone}</a></dd></div>}
        <div><dt className="text-xs text-slate">Topic</dt><dd className="text-ink">{item.topic}</dd></div>
        <div><dt className="text-xs text-slate">Reference</dt><dd className="text-ink">{item.reference}</dd></div>
      </dl>
      {item.safety
        ? <SafetyDetail safety={item.safety} />
        : <p className="mt-5 whitespace-pre-wrap break-words border-t border-mist pt-5 leading-relaxed text-ink">{item.message}</p>}
      {children}
      {item.transfers.length > 0 && (
        <div className="mt-6 border-t border-mist pt-4">
          <h4 className="text-xs font-semibold text-slate">Passed on</h4>
          <ul className="mt-2 space-y-1 text-xs text-slate">
            {item.transfers.map((move) => (
              <li key={move.id}>{when(move.at)}: {move.from} to {move.to}{move.by ? `, by ${move.by}` : ''}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

function TransferModal({ item, colleagues, onClose, onDone }) {
  const { push } = useToast()
  const [recipient, setRecipient] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function transfer() {
    setBusy(true)
    setError('')
    try {
      const res = await api.post(`/inquiries/${item.id}/transfer`, { recipient })
      push(`${res.reference} is now with ${res.recipient.name}`, 'success')
      onDone()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Pass this message on"
      labelledBy="transfer-title"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>Keep it</Button>
          <Button onClick={transfer} loading={busy} disabled={!recipient || busy}>Pass on</Button>
        </>
      }
    >
      {error && <Alert type="error" className="mb-4">{error}</Alert>}
      <Field label="Colleague" htmlFor="transfer-to" hint="Only they will be able to open it. You won’t see it here any more.">
        <Select id="transfer-to" value={recipient} onChange={(e) => setRecipient(e.target.value)}>
          <option value="">Choose a person</option>
          {colleagues.filter((person) => person.code !== item.recipient?.code).map((person) => (
            <option key={person.code} value={person.code}>{recipientLabel(person)}</option>
          ))}
        </Select>
      </Field>
    </Modal>
  )
}

function Messages({ data, filter, setFilter, reload, onReply }) {
  const { push } = useToast()
  const [openId, setOpenId] = useState(null)
  const [passOn, setPassOn] = useState(null)
  const headingRef = useRef(null)
  const item = data.items.find((row) => row.id === openId)

  useEffect(() => {
    if (openId) headingRef.current?.focus()
  }, [openId])

  async function setStatus(status) {
    try {
      await api.patch(`/inquiries/${item.id}`, { status })
      push(`Marked ${STATUS_LABEL[status].toLowerCase()}`, 'success')
      setOpenId(null)
      reload()
    } catch (err) {
      push(err.message, 'error')
    }
  }

  if (item) {
    return (
      <article className="card p-5 sm:p-7">
        <Button variant="ghost" size="sm" onClick={() => setOpenId(null)}><ArrowLeft size={15} aria-hidden="true" /> All messages</Button>
        <h3 ref={headingRef} tabIndex={-1} className="mb-5 mt-3 break-words font-heading text-xl font-bold text-ink outline-none">{item.subject || item.topic}</h3>
        <MessageDetail item={item}>
          <div className="mt-6 flex flex-wrap gap-3">
            {item.email && <Button size="sm" onClick={() => onReply(answerTo(item))}><Mail size={15} aria-hidden="true" /> Reply by email</Button>}
            {!item.safety && <Button variant="outline" size="sm" onClick={() => setPassOn(item)}><Forward size={15} aria-hidden="true" /> Pass on</Button>}
            {item.status !== 'REVIEWED' && <Button variant="outline" size="sm" onClick={() => setStatus('REVIEWED')}>Mark answered</Button>}
            {item.status !== 'ARCHIVED' && <Button variant="ghost" size="sm" onClick={() => setStatus('ARCHIVED')}>Archive</Button>}
          </div>
        </MessageDetail>
        {passOn && <TransferModal item={passOn} colleagues={data.colleagues} onClose={() => setPassOn(null)} onDone={() => { setPassOn(null); setOpenId(null); reload() }} />}
      </article>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-mist p-4 sm:p-5">
        {FILTERS.map(([value, label]) => (
          <Button key={label} variant="outline" size="sm" aria-pressed={filter === value} className={filter === value ? 'border-primary text-primary bg-primary-50' : ''} onClick={() => setFilter(value)}>{label}</Button>
        ))}
        <Button variant="ghost" size="sm" className="ml-auto" onClick={reload}><RefreshCw size={14} aria-hidden="true" /> Refresh</Button>
      </div>
      {data.items.length === 0 ? (
        <p className="px-5 py-12 text-center text-sm text-slate">{filter ? 'No messages here.' : 'No messages yet. New ones appear here and in your email.'}</p>
      ) : (
        <ul className="divide-y divide-mist/70">
          {byUrgency(data.items).map((row) => (
            <li key={row.id}>
              <button type="button" onClick={() => setOpenId(row.id)} className="block w-full px-4 py-4 text-left transition-colors hover:bg-primary-50/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:px-5">
                <span className="flex items-start justify-between gap-3">
                  <span className={`min-w-0 truncate text-sm text-ink ${row.status === 'NEW' ? 'font-bold' : 'font-semibold'}`}>{row.name}{row.company ? `, ${row.company}` : ''}</span>
                  <Badge tone={INQUIRY_TONE[row.status]} className="shrink-0">{STATUS_LABEL[row.status]}</Badge>
                </span>
                <span className="mt-1 block truncate text-sm text-ink">{row.safety ? `${row.topic}: ${row.subject}` : row.subject || row.topic}</span>
                {isUrgent(row) && <span className="mt-2 block"><UrgencyBadge item={row} /></span>}
                <span className="mt-0.5 block text-xs text-slate">{when(row.createdAt)} · {row.reference}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Consultations({ items, reload }) {
  const { push } = useToast()
  const [busy, setBusy] = useState('')

  async function setStatus(code, status) {
    if (busy) return
    setBusy(code)
    try {
      await api.patch(`/appointments/${code}/status`, { status })
      push(`${code} updated`, 'success')
      await reload()
    } catch (err) {
      push(err.message, 'error')
    } finally {
      setBusy('')
    }
  }

  if (!items.length) return <p className="card px-5 py-12 text-center text-sm text-slate">No consultations yet.</p>
  return (
    <ul className="card divide-y divide-mist/70">
      {items.map((row) => (
        <li key={row.id} className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">{prettyDate(row.date)}, {row.startTime}–{row.endTime}</p>
              <p className="mt-0.5 text-sm text-ink">{row.patientName}{row.company ? `, ${row.company}` : ''}</p>
              <p className="mt-0.5 break-words text-xs text-slate">{row.code} · {row.type} · <a href={`mailto:${row.patientEmail}`} className="text-primary hover:underline">{row.patientEmail}</a></p>
            </div>
            <Badge tone={APPOINTMENT_TONE[row.status]} className="shrink-0">{row.status.toLowerCase()}</Badge>
          </div>
          {row.notes && <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate">{row.notes}</p>}
          {NEXT_BOOKING_STATUS[row.status] && (
            <div className="mt-3 flex flex-wrap gap-2">
              {NEXT_BOOKING_STATUS[row.status].map(([status, label]) => (
                <Button key={status} variant={status === 'CANCELLED' ? 'ghost' : 'outline'} size="sm" disabled={busy === row.code} onClick={() => setStatus(row.code, status)}>{label}</Button>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

export default function PrivateInbox({ onReply }) {
  const [filter, setFilter] = useState('')
  const [state, setState] = useState({ loading: true })
  const [view, setView] = useState('messages')
  const latest = useRef(0)

  const load = useCallback(async () => {
    const request = ++latest.current
    try {
      const [messages, bookings] = await Promise.all([
        api.get(`/inquiries/assigned${filter ? `?status=${filter}` : ''}`),
        api.get('/appointments/assigned'),
      ])
      if (request === latest.current) setState({ messages, bookings: bookings.items })
    } catch (err) {
      if (request === latest.current) setState({ error: err.message })
    }
  }, [filter])

  useEffect(() => { load() }, [load])

  if (state.loading) return <div className="grid gap-4" role="status" aria-label="Loading your messages"><SkeletonBlock className="h-16 w-full" /><SkeletonBlock className="h-16 w-full" /><SkeletonBlock className="h-16 w-full" /></div>
  if (state.error) return <Alert type="error" title="Your messages could not be loaded"><p>{state.error}</p><Button variant="outline" size="sm" className="mt-3" onClick={load}>Try again</Button></Alert>
  if (!state.messages.inboxes.length) {
    return (
      <div className="card px-6 py-12 text-center">
        <Inbox size={28} className="mx-auto text-primary" aria-hidden="true" />
        <h2 className="mt-4 font-heading text-lg font-semibold text-ink">This account has no private inbox</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate">Website messages belong to one person’s email address. An administrator can send an invitation to that address from the Inboxes section.</p>
      </div>
    )
  }
  return (
    <>
      <p className="mb-5 flex items-start gap-2.5 text-sm text-slate">
        <Lock size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
        <span>Only you can open these. If an administrator is ever given access, each opening is logged.</span>
      </p>
      {state.messages.colleagues.some((person) => person.code === SAFETY_INBOX) && !state.messages.inboxes.some((inbox) => inbox.code === SAFETY_INBOX) && (
        <p className="mb-5 border-l-4 border-primary bg-primary-50 px-4 py-3 text-sm text-ink">If a message mentions a side effect or a problem with a medicine, pass it on to Pharmacovigilance straight away.</p>
      )}
      <div className="mb-5 flex gap-2" role="group" aria-label="Show">
        {[['messages', 'Messages'], ['bookings', `Consultations (${state.bookings.length})`]].map(([id, label]) => (
          <Button key={id} variant={view === id ? 'primary' : 'outline'} size="sm" aria-pressed={view === id} onClick={() => setView(id)}>{label}</Button>
        ))}
      </div>
      {view === 'messages'
        ? <Messages data={state.messages} filter={filter} setFilter={setFilter} reload={load} onReply={onReply} />
        : <Consultations items={state.bookings} reload={load} />}
    </>
  )
}
