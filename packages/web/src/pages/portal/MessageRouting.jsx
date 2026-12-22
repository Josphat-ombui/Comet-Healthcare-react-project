// Administrators choose who receives which topic and each person's address.

import { useEffect, useState } from 'react'
import { SAFETY_TOPIC } from '../../../../shared/src/safety.js'
import { api } from '../../lib/api.js'
import { useToast } from '../../context/ToastContext.jsx'
import Alert, { Spinner } from '../../components/ui/Alert.jsx'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import { Field, Input, Select } from '../../components/ui/Field.jsx'
import Modal from '../../components/ui/Modal.jsx'

const ACCESS = {
  ACTIVE: { tone: 'success', label: 'Can open inbox' },
  INVITED: { tone: 'warning', label: 'Invited' },
  NONE: { tone: 'neutral', label: 'Email only' },
}

function InboxModal({ mailbox, emailReady, onClose, onSaved }) {
  const [form, setForm] = useState({ name: mailbox?.name || '', title: mailbox?.title || '', email: mailbox?.email || '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const addressChanged = form.email.trim().toLowerCase() !== (mailbox?.email || '').toLowerCase()

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      onSaved(mailbox ? await api.patch(`/admin/mailboxes/${mailbox.id}`, form) : await api.post('/admin/mailboxes', form))
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={mailbox ? `Edit ${mailbox.name}` : 'Add an inbox'} labelledBy="inbox-title">
      <form onSubmit={save} className="space-y-4" noValidate>
        {error && <Alert type="error">{error}</Alert>}
        <Field label="Name" htmlFor="mb-name" required><Input id="mb-name" value={form.name} onChange={setField('name')} /></Field>
        <Field label="Job title" htmlFor="mb-title"><Input id="mb-title" value={form.title} onChange={setField('title')} /></Field>
        <Field label="Email address" htmlFor="mb-email" required hint={addressChanged ? 'We’ll email a code to this address. Nothing goes there until you enter it.' : undefined}>
          <Input id="mb-email" type="email" value={form.email} onChange={setField('email')} disabled={!emailReady} />
        </Field>
        {mailbox?.email && addressChanged && (
          <Alert type="warning">Once confirmed, the current holder loses access, and the new holder sees only messages that arrive from then on.</Alert>
        )}
        <div className="flex justify-end gap-3 border-t border-mist pt-4">
          <Button variant="outline" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" loading={busy} disabled={busy}>Save</Button>
        </div>
      </form>
    </Modal>
  )
}

function CodeForm({ mailbox, onSaved }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function confirm(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      onSaved(await api.post(`/admin/mailboxes/${mailbox.id}/confirm`, { code }))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={confirm} className="mt-4 flex flex-wrap items-end gap-3 bg-warning-light p-4" noValidate>
      <Field label={`Code sent to ${mailbox.pendingEmail}`} htmlFor={`code-${mailbox.id}`} error={error} className="min-w-0 flex-1 basis-56 break-words">
        <Input id={`code-${mailbox.id}`} invalid={!!error} value={code} onChange={(e) => setCode(e.target.value)} autoComplete="one-time-code" />
      </Field>
      <Button type="submit" size="sm" loading={busy} disabled={busy || !code.trim()}>Confirm address</Button>
    </form>
  )
}

function Oversight() {
  const { push } = useToast()
  const [items, setItems] = useState(null)
  const [asking, setAsking] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/oversight').then((res) => setItems(res.items)).catch((err) => setError(err.message))
  }, [])

  async function save(user, granted) {
    setAsking(null)
    try {
      setItems((await api.put(`/admin/oversight/${user.id}`, { granted })).items)
      push(granted ? `${user.firstName} ${user.lastName} can now open private messages` : 'Access removed', 'success')
    } catch (err) {
      push(err.message, 'error')
    }
  }

  return (
    <section className="card p-5 sm:p-6" aria-labelledby="oversight-title">
      <h2 id="oversight-title" className="font-heading text-lg font-semibold text-ink">Access to other people’s messages</h2>
      <p className="mt-1 text-sm leading-relaxed text-slate">Off for everyone, administrators included. Turning it on, and every message opened with it, is written to the audit log.</p>
      {error && <Alert type="error" className="mt-4">{error}</Alert>}
      <ul className="mt-4 divide-y divide-mist/70">
        {items?.map((user) => (
          <li key={user.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">{user.firstName} {user.lastName}</p>
              <p className="break-all text-xs text-slate">{user.email}</p>
            </div>
            <Button variant={user.granted ? 'danger' : 'outline'} size="sm" onClick={() => (user.granted ? save(user, false) : setAsking(user))}>{user.granted ? 'Remove access' : 'Give access'}</Button>
          </li>
        ))}
      </ul>
      {asking && (
        <Modal
          open
          onClose={() => setAsking(null)}
          title={`Give ${asking.firstName} ${asking.lastName} access?`}
          labelledBy="oversight-confirm"
          footer={<><Button variant="outline" onClick={() => setAsking(null)}>Cancel</Button><Button onClick={() => save(asking, true)}>Give access</Button></>}
        >
          <p className="text-sm leading-relaxed text-slate">They will be able to open, archive and pass on every private website message, and open internal message threads. Each use is logged.</p>
        </Modal>
      )}
    </section>
  )
}

export default function MessageRouting() {
  const { push } = useToast()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState('')

  useEffect(() => {
    api.get('/admin/mailboxes').then(setData).catch((err) => setError(err.message))
  }, [])

  async function run(key, action, message) {
    setBusy(key)
    try {
      setData(await action())
      push(message, 'success')
    } catch (err) {
      push(err.message, 'error')
    } finally {
      setBusy('')
    }
  }

  if (error) return <Alert type="error">{error}</Alert>
  if (!data) return <div className="p-8 text-center"><Spinner label="Loading inboxes…" /></div>

  const ready = data.mailboxes.filter((mailbox) => mailbox.isActive && mailbox.email)
  const unread = data.mailboxes.filter((mailbox) => mailbox.newMessages > 0 && mailbox.portalAccess !== 'ACTIVE')
  return (
    <div className="space-y-6">
      {!data.emailReady && (
        <Alert type="warning" title="Email sending is not set up yet">
          New messages are saved and their emails wait here. Until email works, addresses cannot be changed and people cannot be invited to open their inbox.
        </Alert>
      )}
      {!data.emailReady && unread.length > 0 && (
        <Alert type="error" title="Some messages have not reached anyone">
          {unread.map((mailbox) => `${mailbox.name} (${mailbox.newMessages})`).join(', ')}
        </Alert>
      )}

      {data.topics.some((topic) => topic.code === SAFETY_TOPIC.code && !topic.recipient) && (
        <Alert type="error" title="The side effect form is closed">
          Nobody has confirmed the address that receives side effects and product problems. Under Private inboxes, edit
          Pharmacovigilance, enter its email address and then the code sent to it. The form opens at once.
        </Alert>
      )}

      <section className="card p-5 sm:p-6" aria-labelledby="topics-title">
        <h2 id="topics-title" className="font-heading text-lg font-semibold text-ink">Who receives each topic</h2>
        <p className="mt-1 text-sm leading-relaxed text-slate">One person per topic. General enquiries also catch anything that matches no topic, but never side effects or product problems.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {data.topics.map((topic) => (
            <Field key={topic.code} label={topic.label} htmlFor={`topic-${topic.code}`}>
              <Select
                id={`topic-${topic.code}`}
                disabled={!!busy}
                value={ready.find((mailbox) => mailbox.code === topic.recipient?.code)?.id || ''}
                onChange={(e) => run(topic.code, () => api.put(`/admin/topics/${topic.code}`, { mailboxId: e.target.value }), `${topic.label} updated`)}
              >
                {!topic.recipient && <option value="">Choose a person</option>}
                {ready.map((mailbox) => <option key={mailbox.id} value={mailbox.id}>{mailbox.name}</option>)}
              </Select>
            </Field>
          ))}
        </div>
      </section>

      <section className="card" aria-labelledby="inboxes-title">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-mist p-5 sm:p-6">
          <h2 id="inboxes-title" className="font-heading text-lg font-semibold text-ink">Private inboxes</h2>
          <Button size="sm" onClick={() => setEditing({})} disabled={!data.emailReady}>Add an inbox</Button>
        </div>
        <ul className="divide-y divide-mist/70">
          {data.mailboxes.map((mailbox) => (
            <li key={mailbox.id} className="p-5 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{mailbox.name}</p>
                  <p className="break-words text-xs text-slate">{[mailbox.title, mailbox.email || 'no confirmed address'].filter(Boolean).join(' · ')}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {mailbox.newMessages > 0 && <Badge tone="primary">{mailbox.newMessages} new</Badge>}
                  <Badge tone={mailbox.isActive ? ACCESS[mailbox.portalAccess].tone : 'neutral'}>{mailbox.isActive ? ACCESS[mailbox.portalAccess].label : 'Switched off'}</Badge>
                  {mailbox.isActive && mailbox.portalAccess !== 'ACTIVE' && (
                    <Button variant="outline" size="sm" disabled={!!busy || !data.emailReady || !mailbox.email} loading={busy === mailbox.id} onClick={() => run(mailbox.id, () => api.post(`/admin/mailboxes/${mailbox.id}/invite`), `Invitation sent to ${mailbox.email}`)}>
                      {mailbox.portalAccess === 'INVITED' ? 'Invite again' : 'Invite'}
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => setEditing(mailbox)} aria-label={`Edit ${mailbox.name}`}>Edit</Button>
                  {!mailbox.isDefault && mailbox.topics.length === 0 && (
                    <Button variant="ghost" size="sm" disabled={!!busy} aria-label={`Switch ${mailbox.name} ${mailbox.isActive ? 'off' : 'on'}`} onClick={() => run(mailbox.id, () => api.patch(`/admin/mailboxes/${mailbox.id}`, { isActive: !mailbox.isActive }), 'Inbox updated')}>{mailbox.isActive ? 'Switch off' : 'Switch on'}</Button>
                  )}
                </div>
              </div>
              {mailbox.pendingEmail && <CodeForm mailbox={mailbox} onSaved={(next) => { setData(next); push('Address confirmed', 'success') }} />}
            </li>
          ))}
        </ul>
      </section>

      <Oversight />
      {editing && <InboxModal mailbox={editing.id ? editing : null} emailReady={data.emailReady} onClose={() => setEditing(null)} onSaved={(next) => { setData(next); setEditing(null); push('Inbox saved', 'success') }} />}
    </div>
  )
}
