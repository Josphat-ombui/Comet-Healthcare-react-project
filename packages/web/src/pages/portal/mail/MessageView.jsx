import { useEffect, useMemo, useRef, useState } from 'react'
import { Archive, ArrowLeft, Download, Forward, ImageIcon, Inbox, MailOpen, Paperclip, Reply, ReplyAll, ShieldAlert, Star, Trash2 } from 'lucide-react'
import { useToast } from '../../../context/ToastContext.jsx'
import Alert from '../../../components/ui/Alert.jsx'
import Button from '../../../components/ui/Button.jsx'
import IconButton from '../../../components/ui/IconButton.jsx'
import { SkeletonBlock } from '../../../components/ui/SmartImage.jsx'
import { cleanHtml, downloadFile, fileSize, fullDate, isInlinePicture, loadPictures, nameOf } from './mail.js'

/** A web-formatted email in its own page, without scripts or outside content. */
function WebContent({ item }) {
  const frame = useRef(null)
  const watcher = useRef(null)
  const [showImages, setShowImages] = useState(false)
  const [pictures, setPictures] = useState(null)
  const { page, blocked } = useMemo(() => cleanHtml(item.html, { pictures: pictures || {}, showImages }), [item, pictures, showImages])

  useEffect(() => {
    let current = true
    let urls = {}
    loadPictures(item).then((loaded) => {
      urls = loaded
      if (current && Object.keys(loaded).length) setPictures(loaded)
      else Object.values(loaded).forEach((url) => URL.revokeObjectURL(url))
    })
    return () => {
      current = false
      Object.values(urls).forEach((url) => URL.revokeObjectURL(url))
    }
  }, [item])

  useEffect(() => () => watcher.current?.disconnect(), [])

  // The frame is as tall as the email, so the page scrolls instead of the frame.
  function fit() {
    const body = frame.current?.contentDocument?.body
    if (!body) return
    watcher.current?.disconnect()
    watcher.current = new ResizeObserver(() => {
      if (frame.current) frame.current.style.height = `${body.ownerDocument.documentElement.offsetHeight + 20}px`
    })
    watcher.current.observe(body.ownerDocument.documentElement)
  }

  return (
    <>
      {blocked && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-cream px-4 py-1.5 text-sm text-slate">
          <span>Pictures from the internet are hidden, because they can tell the sender that you opened this.</span>
          <Button variant="ghost" size="sm" onClick={() => setShowImages(true)}><ImageIcon size={15} aria-hidden="true" /> Show pictures</Button>
        </div>
      )}
      <iframe
        ref={frame}
        title="Email content"
        sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        referrerPolicy="no-referrer"
        srcDoc={page}
        onLoad={fit}
        className="block min-h-40 w-full"
      />
    </>
  )
}

const LINK = /(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]'])/g

const PlainContent = ({ text }) => (
  <p className="whitespace-pre-wrap leading-relaxed text-ink wrap-anywhere">
    {text.trimEnd().split(LINK).map((piece, index) => (index % 2
      // eslint-disable-next-line react/no-array-index-key
      ? <a key={index} href={piece} target="_blank" rel="noopener noreferrer" className="text-primary underline">{piece}</a>
      : piece))}
  </p>
)

function PeopleLine({ label, people }) {
  if (!people?.length) return null
  return (
    <p className="text-sm text-slate wrap-anywhere">
      {label} {people.map((person) => (person.name ? `${person.name} <${person.address}>` : person.address)).join(', ')}
    </p>
  )
}

/** One email. `item` holds the list row at first and the whole email once loaded. */
export default function MessageView({ item, role, account, error, onRetry, onBack, onAction, onReply }) {
  const { push } = useToast()
  const heading = useRef(null)
  const [saving, setSaving] = useState('')
  const loaded = item.text !== undefined
  const [sender] = item.from
  const outside = sender && sender.address.split('@')[1]?.toLowerCase() !== account.address.split('@')[1]
  const others = loaded && new Set([...item.to, ...item.cc].map((person) => person.address.toLowerCase()).filter((address) => address !== account.address)).size
  const files = loaded ? item.attachments.filter((file) => !isInlinePicture(item, file)) : []

  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [item.uid])

  async function save(file) {
    setSaving(file.part)
    try {
      await downloadFile(item, file)
    } catch (err) {
      push(err.message, 'error')
    } finally {
      setSaving('')
    }
  }

  return (
    <article className="flex h-full flex-col">
      <div className="flex items-center border-b border-mist py-1.5 pl-1 pr-2" role="toolbar" aria-label="Email actions">
        <IconButton icon={ArrowLeft} label="Back to the list" className="@3xl:hidden" onClick={onBack} />
        <span className="flex-1" />
        <IconButton icon={Star} label={item.starred ? 'Remove star' : 'Add star'} active={item.starred} iconClassName={item.starred ? 'fill-current' : ''} onClick={() => onAction(item.starred ? 'unstar' : 'star')} />
        <IconButton icon={MailOpen} label="Mark as unread" onClick={() => onAction('unread')} />
        {['junk', 'trash', 'archive'].includes(role) && <IconButton icon={Inbox} label={role === 'junk' ? 'Not spam, move to Inbox' : 'Move to Inbox'} onClick={() => onAction('inbox')} />}
        {!['archive', 'junk', 'trash', 'sent'].includes(role) && <IconButton icon={Archive} label="Archive" onClick={() => onAction('archive')} />}
        {!['junk', 'trash', 'sent'].includes(role) && <IconButton icon={ShieldAlert} label="Move to Spam" onClick={() => onAction('junk')} />}
        <IconButton icon={Trash2} label={['junk', 'trash'].includes(role) ? 'Delete for good' : 'Move to Trash'} danger onClick={() => onAction(['junk', 'trash'].includes(role) ? 'delete' : 'trash')} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 @3xl:px-7">
        <h2 ref={heading} tabIndex={-1} className="font-heading text-xl font-bold text-ink outline-none wrap-anywhere">{item.subject || 'No subject'}</h2>
        <div className="mt-4 flex items-start gap-3 border-b border-mist pb-4">
          <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center bg-primary-50 font-heading font-bold text-primary">{nameOf(sender)[0].toUpperCase()}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <p className="font-semibold text-ink wrap-anywhere">{nameOf(sender)}</p>
              <p className="text-xs text-slate">{fullDate(item.date)}</p>
            </div>
            {sender?.name && <p className="text-sm text-slate wrap-anywhere">{sender.address}{outside ? ' (outside Comet)' : ''}</p>}
            <PeopleLine label="To" people={item.to} />
            <PeopleLine label="Cc" people={item.cc} />
            <PeopleLine label="Bcc" people={item.bcc} />
          </div>
        </div>

        <div className="py-5">
          {error && <Alert type="error" title="This email could not be opened"><p>{error}</p><Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>Try again</Button></Alert>}
          {!loaded && !error && <div role="status" aria-label="Opening the email" className="grid gap-3"><SkeletonBlock className="h-4 w-11/12" /><SkeletonBlock className="h-4 w-4/5" /><SkeletonBlock className="h-4 w-3/5" /></div>}
          {loaded && (item.html ? <WebContent key={item.uid} item={item} /> : item.text.trim() ? <PlainContent text={item.text} /> : <p className="text-sm text-slate">This email has no text.</p>)}
        </div>

        {files.length > 0 && (
          <div className="border-t border-mist py-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-ink"><Paperclip size={15} aria-hidden="true" /> {files.length === 1 ? '1 file' : `${files.length} files`}</h3>
            <ul className="mt-3 grid gap-2 @2xl:grid-cols-2">
              {files.map((file) => (
                <li key={file.part}>
                  <button type="button" disabled={saving === file.part} onClick={() => save(file)} className="flex min-h-14 w-full cursor-pointer items-center gap-3 border border-mist px-4 py-2 text-left transition-colors hover:border-primary hover:bg-primary-50">
                    <Download size={17} className="shrink-0 text-primary" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">{file.name}</span>
                      <span className="block text-xs text-slate">{saving === file.part ? 'Downloading' : fileSize(file.size)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {outside && <p className="mt-3 text-xs text-slate">Open files only if you know this sender and expected them.</p>}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-mist px-4 py-2.5">
        <Button size="sm" disabled={!loaded} onClick={() => onReply('reply')}><Reply size={15} aria-hidden="true" /> Reply</Button>
        {others > 0 && <Button variant="outline" size="sm" onClick={() => onReply('all')}><ReplyAll size={15} aria-hidden="true" /> Reply all</Button>}
        <Button variant="outline" size="sm" disabled={!loaded} onClick={() => onReply('forward')}><Forward size={15} aria-hidden="true" /> Forward</Button>
      </div>
    </article>
  )
}
