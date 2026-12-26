import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { chatMessage, isSafetyMatter } from '../../../../shared/src/assistant.js'
import { api, fieldErrorsFrom } from '../../lib/api.js'
import { useContent } from '../../context/ContentContext.jsx'
import { newSubmissionKey, offeredTopic, useRecipients } from '../../lib/useRecipients.js'
import PrivacyNote, { recipientLabel } from '../PrivacyNote.jsx'
import SpamTrap from '../SpamTrap.jsx'
import Alert from '../ui/Alert.jsx'
import Button from '../ui/Button.jsx'
import { Field, Input, Select, Textarea } from '../ui/Field.jsx'
import { Link } from '../ui/SmartLink.jsx'

/** A message from the chat to the one person who looks after its topic. */
export default function ChatMessageForm({ content, topic, questions, onReport, onDone }) {
  const words = content.form
  const labels = useContent().site.contact.details.topics
  const [form, setForm] = useState(() => ({
    topic: offeredTopic(labels, topic),
    message: questions.filter((text) => !isSafetyMatter(text)).at(-1) || '',
    name: '',
    email: '',
    phone: '',
    website: '',
  }))
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [warned, setWarned] = useState(false)
  const submissionKey = useRef(newSubmissionKey())
  const title = useRef(null)
  const { topics } = useRecipients()
  const chosen = topics.find((item) => item.code === form.topic)
  const setField = (key) => (event) => setForm((before) => ({ ...before, [key]: event.target.value }))

  useEffect(() => title.current?.focus(), [])

  async function submit(event) {
    event.preventDefault()
    // Only the medicine safety team should receive these, so ask first.
    if (!warned && isSafetyMatter(form.message)) {
      setWarned(true)
      return
    }
    setError('')
    setFieldErrors({})
    setSending(true)
    try {
      const sent = await api.post('/inquiries', {
        topic: form.topic,
        name: form.name,
        email: form.email,
        phone: form.phone,
        website: form.website,
        subject: `Website chat: ${chosen?.label || 'message'}`,
        message: chatMessage(form.message, questions),
        submissionKey: submissionKey.current,
      })
      onDone([
        `${words.sent} ${sent.recipient ? recipientLabel(sent.recipient) : words.team}. ${words.reference} ${sent.reference}.`,
        `${words.replyTo} ${form.email.trim()}.`,
        sent.emailed && words.copy,
      ].filter(Boolean).join(' '))
    } catch (problem) {
      setFieldErrors(fieldErrorsFrom(problem.data || {}))
      setError(problem.message)
      setSending(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain bg-white p-4">
      <h3 ref={title} tabIndex={-1} className="text-lg font-semibold text-ink outline-none">{content.messageTitle}</h3>
      <div className="mt-4 grid gap-4">
        <Field label={words.topic.label} htmlFor="chat-topic">
          <Select id="chat-topic" value={form.topic} onChange={setField('topic')}>
            {topics.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
          </Select>
        </Field>
        <PrivacyNote />
        <Field label={words.message.label} htmlFor="chat-message" error={fieldErrors.message} required>
          <Textarea id="chat-message" rows={4} required maxLength={3000} invalid={!!fieldErrors.message} value={form.message} onChange={setField('message')} />
        </Field>
        <Field label={words.name.label} htmlFor="chat-name" error={fieldErrors.name} required>
          <Input id="chat-name" required invalid={!!fieldErrors.name} value={form.name} onChange={setField('name')} autoComplete="name" />
        </Field>
        <Field label={words.email.label} htmlFor="chat-email" error={fieldErrors.email} required>
          <Input id="chat-email" type="email" required invalid={!!fieldErrors.email} value={form.email} onChange={setField('email')} autoComplete="email" />
        </Field>
        <Field label={words.phone.label} htmlFor="chat-phone" error={fieldErrors.phone}>
          <Input id="chat-phone" type="tel" invalid={!!fieldErrors.phone} value={form.phone} onChange={setField('phone')} autoComplete="tel" />
        </Field>
        <SpamTrap value={form.website} onChange={setField('website')} />
        {warned && (
          <Alert type="warning" title="Is this about a side effect or a faulty medicine?">
            Then please <Link to="/safety#report" onClick={onReport} className="font-semibold underline">use the report form</Link>. It goes only to our medicine safety team. If not, send your message below.
          </Alert>
        )}
        {error && <Alert type="error">{error}</Alert>}
        {content.messagePrivacy && <p className="text-xs leading-relaxed text-slate">{content.messagePrivacy}</p>}
        <Button type="submit" block loading={sending} disabled={sending}>{warned ? 'It is not, send my message' : words.send} <Send size={16} aria-hidden="true" /></Button>
      </div>
    </form>
  )
}
