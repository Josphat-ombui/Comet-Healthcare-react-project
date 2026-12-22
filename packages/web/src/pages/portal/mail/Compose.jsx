// Writing an email: new, reply, forward or a saved draft.

import { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { ArrowLeft, Paperclip, Send, Trash2, X } from 'lucide-react'
import { api } from '../../../lib/api.js'
import { useToast } from '../../../context/ToastContext.jsx'
import Alert from '../../../components/ui/Alert.jsx'
import Button from '../../../components/ui/Button.jsx'
import IconButton from '../../../components/ui/IconButton.jsx'
import PeopleField from './PeopleField.jsx'
import { changeEmails, fileSize, uploadFile } from './mail.js'

const wordsOf = ({ to, cc, bcc, subject, text, attachments }) => JSON.stringify([to, cc, bcc, subject, text, attachments.map((file) => file.key)])

/**
 * `handle.leave()` saves unfinished work as a draft and resolves to false if
 * that failed, so nothing written is lost by opening something else.
 * `onDone(changedDrafts)` is called when the composer should close.
 */
export default function Compose({ start, title, account, contacts, handle, onDone }) {
  const { push } = useToast()
  const [mail, setMail] = useState(start)
  const [copies, setCopies] = useState(start.cc.length > 0 || start.bcc.length > 0)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [untouched, setUntouched] = useState(() => wordsOf(start))
  const sendKey = useRef(null)
  const textRef = useRef(null)
  const change = (part) => setMail((current) => ({ ...current, ...part }))

  const uploading = mail.attachments.some((file) => file.progress !== undefined)
  const total = mail.attachments.reduce((sum, file) => sum + file.size, 0)
  const dirty = wordsOf(mail) !== untouched
  const people = mail.to.length + mail.cc.length + mail.bcc.length

  // A reply starts in the text, above the quoted email; a new email starts at "To".
  useEffect(() => {
    if (!start.to.length) return
    textRef.current?.focus({ preventScroll: true })
    textRef.current?.setSelectionRange(0, 0)
  }, [start])

  useEffect(() => {
    if (!dirty) return undefined
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const payload = useCallback(() => ({
    to: mail.to, cc: mail.cc, bcc: mail.bcc, subject: mail.subject, text: mail.text, original: mail.original, draft: mail.draft,
    attachments: mail.attachments.map((file) => file.source),
  }), [mail])

  const saveDraft = useCallback(async () => {
    if (uploading) {
      setError('Wait until the files have been added, then try again.')
      return false
    }
    setBusy('draft')
    setError('')
    try {
      const { item } = await api.put('/mail/draft', payload())
      const saved = {
        ...mail,
        draft: { folder: item.folder, uid: item.uid },
        // The files now live inside the draft.
        attachments: mail.attachments.map((file, index) => ({ ...file, source: { folder: item.folder, uid: item.uid, part: item.attachments[index].part } })),
      }
      setMail(saved)
      setUntouched(wordsOf(saved))
      push('Saved in Drafts', 'success')
      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setBusy('')
    }
  }, [mail, payload, push, uploading])

  const leave = useCallback(async () => (busy ? false : dirty ? saveDraft() : true), [busy, dirty, saveDraft])
  useImperativeHandle(handle, () => ({ leave }), [leave])

  async function send() {
    setBusy('send')
    setError('')
    // The same key on every attempt, so a retry after a lost connection cannot send twice.
    sendKey.current ||= crypto.randomUUID()
    try {
      const { refused, saved } = await api.post('/mail/send', { ...payload(), sendKey: sendKey.current })
      if (refused.length) push(`Sent, but not to ${refused.join(', ')}. Please check that address.`, 'error')
      else push('Email sent', 'success')
      if (saved === false) push('The email went out, but its copy could not be saved in your Sent folder.', 'error')
      onDone(true)
    } catch (err) {
      setError(err.message)
      setBusy('')
    }
  }

  async function discard() {
    setBusy('discard')
    try {
      if (mail.draft) await changeEmails(mail.draft.folder, [mail.draft.uid], 'delete')
      mail.attachments.filter((file) => file.source?.fileId).forEach((file) => api.delete(`/mail/uploads/${file.source.fileId}`).catch(() => {}))
      onDone(Boolean(mail.draft))
    } catch (err) {
      setError(err.message)
      setBusy('')
    }
  }

  async function addFiles(files) {
    setError('')
    let room = account.maxAttachmentBytes - total
    for (const file of files) {
      if (!file.size) { setError(`${file.name} is empty.`); continue }
      if (file.size > room) {
        setError(`${file.name} does not fit. One email can carry ${fileSize(account.maxAttachmentBytes)} of files.`)
        continue
      }
      room -= file.size
      const key = crypto.randomUUID()
      const patch = (part) => setMail((current) => ({ ...current, attachments: current.attachments.map((item) => (item.key === key ? { ...item, ...part } : item)) }))
      setMail((current) => ({ ...current, attachments: [...current.attachments, { key, name: file.name, size: file.size, progress: 0 }] }))
      try {
        const fileId = await uploadFile(file, (progress) => patch({ progress }))
        patch({ source: { fileId }, progress: undefined })
      } catch (err) {
        setMail((current) => ({ ...current, attachments: current.attachments.filter((item) => item.key !== key) }))
        setError(`${file.name}: ${err.message}`)
      }
    }
  }

  function removeFile(file) {
    change({ attachments: mail.attachments.filter((item) => item !== file) })
    if (file.source?.fileId) api.delete(`/mail/uploads/${file.source.fileId}`).catch(() => {})
  }

  return (
    <section aria-label={title} className="flex h-full min-h-[70dvh] flex-col @3xl:min-h-0">
      <header className="flex items-center gap-1 border-b border-mist py-1.5 pl-1 pr-3">
        <IconButton icon={ArrowLeft} label="Close and keep a draft" disabled={Boolean(busy)} onClick={async () => { if (await leave()) onDone(true) }} />
        <h2 className="min-w-0 flex-1 truncate font-heading text-lg font-semibold text-ink">{title}</h2>
        <Button size="sm" onClick={send} loading={busy === 'send'} disabled={Boolean(busy) || uploading || !people}>
          <Send size={15} aria-hidden="true" /> {busy === 'send' ? 'Sending' : 'Send'}
        </Button>
      </header>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {error && <Alert type="error" className="m-4 mb-0">{error}</Alert>}
        <PeopleField label="To" people={mail.to} onChange={(to) => change({ to })} suggestions={contacts} autoFocus={!start.to.length}>
          {!copies && <button type="button" className="min-h-11 shrink-0 cursor-pointer px-2 text-sm font-semibold text-primary hover:underline" onClick={() => setCopies(true)}>Cc / Bcc</button>}
        </PeopleField>
        {copies && (
          <>
            <PeopleField label="Cc" people={mail.cc} onChange={(cc) => change({ cc })} suggestions={contacts} />
            <PeopleField label="Bcc" people={mail.bcc} onChange={(bcc) => change({ bcc })} suggestions={contacts} />
          </>
        )}
        <input
          className="border-b border-mist bg-transparent px-4 py-3 text-base font-semibold text-ink outline-none placeholder:font-normal placeholder:text-slate focus:border-primary sm:px-5"
          aria-label="Subject"
          placeholder="Subject"
          maxLength={300}
          value={mail.subject}
          onChange={(event) => change({ subject: event.target.value })}
        />
        <textarea
          ref={textRef}
          className="min-h-64 w-full flex-1 resize-none bg-transparent px-4 py-4 text-base leading-relaxed text-ink outline-none placeholder:text-slate sm:px-5"
          aria-label="Your message"
          placeholder="Write your message"
          value={mail.text}
          onChange={(event) => change({ text: event.target.value })}
        />
        {mail.attachments.length > 0 && (
          <ul className="grid gap-2 border-t border-mist px-4 py-3 sm:px-5" aria-label="Attached files">
            {mail.attachments.map((file) => (
              <li key={file.key} className="flex items-center gap-2 bg-cream pl-3 text-sm">
                <Paperclip size={15} className="shrink-0 text-slate" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-ink">{file.name}</span>
                <span className="shrink-0 text-xs text-slate" aria-live="polite">{file.progress === undefined ? fileSize(file.size) : `Adding ${Math.round(file.progress * 100)}%`}</span>
                <IconButton icon={X} label={`Remove ${file.name}`} disabled={file.progress !== undefined} onClick={() => removeFile(file)} />
              </li>
            ))}
          </ul>
        )}
      </div>
      <footer className="flex flex-wrap items-center gap-1 border-t border-mist px-2 py-1.5">
        <label className="btn btn-ghost btn-sm focus-within:outline-3 focus-within:outline-primary-strong">
          <Paperclip size={15} aria-hidden="true" /> Attach files
          <input type="file" multiple className="sr-only" onChange={(event) => { addFiles([...event.target.files]); event.target.value = '' }} />
        </label>
        <Button variant="ghost" size="sm" onClick={saveDraft} loading={busy === 'draft'} disabled={Boolean(busy) || uploading || !dirty}>Save draft</Button>
        <IconButton icon={Trash2} label="Discard this email" danger className="ml-auto" disabled={Boolean(busy)} onClick={discard} />
      </footer>
    </section>
  )
}
