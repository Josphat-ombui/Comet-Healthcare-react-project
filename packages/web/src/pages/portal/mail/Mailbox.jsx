// The signed-in person's own email: folders, list, reading and writing.
// Wide screens show them side by side; phones show one at a time.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Archive, ChevronLeft, ChevronRight, FileText, Folder, Inbox, Mail, MailOpen, Paperclip, PenLine, RefreshCw, Reply, Search, Send, Settings, ShieldAlert, Star, Trash2, X } from 'lucide-react'
import { api } from '../../../lib/api.js'
import { useToast } from '../../../context/ToastContext.jsx'
import Alert from '../../../components/ui/Alert.jsx'
import Button from '../../../components/ui/Button.jsx'
import { Select } from '../../../components/ui/Field.jsx'
import IconButton from '../../../components/ui/IconButton.jsx'
import Modal from '../../../components/ui/Modal.jsx'
import { SkeletonBlock } from '../../../components/ui/SmartImage.jsx'
import Compose from './Compose.jsx'
import ConnectMailbox from './ConnectMailbox.jsx'
import MailSettings from './MailSettings.jsx'
import MessageView from './MessageView.jsx'
import { addPeople, changeEmails, forward, fromDraft, namesOf, newEmail, replyTo, shortDate } from './mail.js'

const REFRESH = 120_000
const FOLDER_ICONS = { inbox: Inbox, drafts: FileText, sent: Send, archive: Archive, junk: ShieldAlert, trash: Trash2 }
const DONE = { archive: 'Moved to Archive', junk: 'Moved to Spam', trash: 'Moved to Trash', inbox: 'Moved to Inbox', delete: 'Deleted' }
const FLAG_CHANGES = { read: { read: true }, unread: { read: false }, star: { starred: true }, unstar: { starred: false } }
const EMPTY = { inbox: 'Your inbox is empty.', drafts: 'No drafts. Emails you start and don’t send are kept here.', sent: 'Nothing sent yet.', archive: 'Nothing archived yet.', junk: 'No spam.', trash: 'Trash is empty.' }

function Row({ item, role, open, selected, onOpen, onSelect, onStar }) {
  const people = role === 'sent' || role === 'drafts' ? item.to : item.from
  const who = namesOf(people) || (role === 'drafts' ? 'No recipient yet' : 'Unknown sender')
  const subject = item.subject || 'No subject'
  return (
    <li className={`flex items-stretch ${open ? 'bg-primary-50' : selected ? 'bg-ice' : 'hover:bg-cream'}`}>
      <label className="flex w-11 shrink-0 cursor-pointer items-center justify-center">
        <input type="checkbox" className="h-4.5 w-4.5 cursor-pointer accent-primary" aria-label={`Select ${subject}, ${who}`} checked={selected} onChange={onSelect} />
      </label>
      <button type="button" id={`mail-${item.uid}`} onClick={onOpen} aria-current={open || undefined} className="min-w-0 flex-1 cursor-pointer py-3 text-left -outline-offset-3">
        <span className="flex items-baseline gap-2">
          {!item.read && <span className="h-2 w-2 shrink-0 self-center rounded-full bg-primary"><span className="sr-only">Unread</span></span>}
          <span className={`min-w-0 flex-1 truncate text-sm text-ink ${item.read ? '' : 'font-bold'}`}>{role === 'sent' ? `To ${who}` : who}</span>
          <span className="shrink-0 text-xs text-slate">{shortDate(item.date)}</span>
        </span>
        <span className="mt-0.5 flex items-center gap-2">
          <span className={`min-w-0 flex-1 truncate text-sm ${item.read ? 'text-slate' : 'font-semibold text-ink'}`}>{subject}</span>
          {item.answered && <Reply size={14} className="shrink-0 text-slate" aria-label="Answered" />}
          {item.files > 0 && <Paperclip size={14} className="shrink-0 text-slate" aria-label="Has files" />}
        </span>
      </button>
      <IconButton icon={Star} label={item.starred ? `Remove star from ${subject}` : `Star ${subject}`} active={item.starred} iconClassName={item.starred ? 'fill-current' : ''} className="self-center" onClick={onStar} />
    </li>
  )
}

const ListSkeleton = () => (
  <div role="status" aria-label="Loading your email" className="divide-y divide-mist/70">
    {Array.from({ length: 8 }, (_, index) => <div key={index} className="grid h-16.5 content-center gap-2 px-11"><SkeletonBlock className="h-3.5 w-2/5" /><SkeletonBlock className="h-3.5 w-4/5" /></div>)}
  </div>
)

function DeleteDialog({ count, onClose, onConfirm }) {
  return (
    <Modal
      open
      onClose={onClose}
      title={count === 1 ? 'Delete this email for good?' : `Delete ${count} emails for good?`}
      labelledBy="mail-delete-title"
      footer={<><Button variant="outline" onClick={onClose}>Keep</Button><Button variant="danger" onClick={onConfirm}>Delete</Button></>}
    >
      <p className="text-sm leading-relaxed text-slate">It will also disappear from your phone and webmail, and cannot be brought back.</p>
    </Modal>
  )
}

function MailClient({ account, setAccount, visible, request, onRequestTaken, onUnread, onDisconnected }) {
  const { push } = useToast()
  const [params, setParams] = useSearchParams()
  const [where, setWhere] = useState({ page: 1 })
  const [list, setList] = useState(null)
  const [listError, setListError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState([])
  const [message, setMessage] = useState(null)
  const [messageError, setMessageError] = useState('')
  const [compose, setCompose] = useState(null)
  const [settings, setSettings] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const cache = useRef(new Map())
  const latestList = useRef(0)
  const latestMessage = useRef(0)
  const composer = useRef(null)
  const root = useRef(null)

  const folder = list?.folders.find((item) => item.path === (where.folder || list.folder))
  const role = folder?.role
  const pane = params.get('email')

  // ------------------------------------------------------------- the list

  const load = useCallback(async ({ quiet = false } = {}) => {
    const mine = ++latestList.current
    setRefreshing(true)
    try {
      const data = await api.post('/mail/list', where)
      if (mine !== latestList.current) return
      setList(data)
      setListError('')
      onUnread(data.folders.find((item) => item.role === 'inbox')?.unread || 0)
    } catch (err) {
      if (mine !== latestList.current) return
      if (err.status === 409) { push(err.message, 'error'); onDisconnected() } else if (!quiet) setListError(err.message)
    } finally {
      if (mine === latestList.current) setRefreshing(false)
    }
  }, [where, onUnread, onDisconnected, push])

  useEffect(() => { load() }, [load])

  // New email shows up by itself while the page is being looked at.
  useEffect(() => {
    if (!visible) return undefined
    const refresh = () => { if (!document.hidden) load({ quiet: true }) }
    const timer = setInterval(refresh, REFRESH)
    document.addEventListener('visibilitychange', refresh)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', refresh) }
  }, [visible, load])

  function show(next) {
    setWhere({ page: 1, ...next })
    setList((current) => (current ? { ...current, items: null } : current))
    setListError('')
    setSelected([])
  }

  const patchRows = (uids, change) => setList((current) => (current?.items ? { ...current, items: current.items.map((row) => (uids.includes(row.uid) ? { ...row, ...change } : row)) } : current))

  // ------------------------------------------- what fills the reading area
  // The address bar remembers that something is open, so the phone's Back
  // button returns to the list instead of leaving the portal.

  const openPane = useCallback((name) => setParams((current) => { current.set('email', name); return current }, { replace: Boolean(pane), preventScrollReset: true }), [pane, setParams])
  const closePane = useCallback(() => setParams((current) => { current.delete('email'); return current }, { replace: true, preventScrollReset: true }), [setParams])

  const finishCompose = useCallback((changed) => {
    setCompose(null)
    closePane()
    if (changed) load({ quiet: true })
  }, [closePane, load])

  const startCompose = useCallback((start, title) => {
    setMessage(null)
    setCompose({ key: crypto.randomUUID(), start, title })
    openPane('new')
  }, [openPane])

  /** Keep unfinished writing before showing something else. */
  const leaveCompose = async () => !compose || await composer.current.leave()

  // Back button: close what is open.
  useEffect(() => {
    if (pane) return
    latestMessage.current += 1
    if (message) requestAnimationFrame(() => document.getElementById(`mail-${message.uid}`)?.focus())
    setMessage(null)
    setMessageError('')
    if (compose && composer.current) {
      composer.current.leave().then((left) => (left ? finishCompose(true) : openPane('new')))
    }
    // Only when the address changes: starting to write sets both together.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pane])

  // An email opened from far down a long list starts at its top.
  const opened = compose?.key || message?.uid
  useEffect(() => {
    if (opened && root.current.getBoundingClientRect().top < 0) root.current.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [opened])

  // After a reload nothing is open yet, whatever the address says.
  useEffect(() => {
    if (pane) closePane()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!request) return
    onRequestTaken()
    Promise.resolve(leaveCompose()).then((left) => { if (left) startCompose(newEmail(account, request), 'New email') })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request])

  const fetchMessage = async (item) => {
    const key = `${item.folder}/${item.uid}`
    if (!cache.current.has(key)) {
      const data = await api.get(`/mail/message?${new URLSearchParams({ folder: item.folder, uid: item.uid })}`)
      cache.current.set(key, data.item)
    } else if (!item.read) {
      changeEmails(item.folder, [item.uid], 'read').catch(() => {})
    }
    return cache.current.get(key)
  }

  async function openMessage(row) {
    if (!await leaveCompose()) return
    const item = { ...row, folder: list.folder }
    const mine = ++latestMessage.current
    setCompose(null)
    setMessageError('')
    setMessage(item)
    openPane(String(item.uid))
    try {
      const full = await fetchMessage(item)
      if (!row.read) {
        patchRows([row.uid], { read: true })
        if (role === 'inbox') onUnread((count) => Math.max(0, count - 1))
        setList((current) => ({ ...current, folders: current.folders.map((entry) => (entry.path === item.folder ? { ...entry, unread: Math.max(0, entry.unread - 1) } : entry)) }))
      }
      if (mine !== latestMessage.current) return
      if (role === 'drafts') startCompose(fromDraft(full), 'Draft')
      else setMessage({ ...full, starred: row.starred, read: true })
    } catch (err) {
      if (mine === latestMessage.current) setMessageError(err.message)
    }
  }

  // ----------------------------------------------------------- organising

  async function act(uids, action, confirmed = false) {
    if (action === 'delete' && !confirmed) { setDeleting(uids); return }
    const path = list.folder
    if (FLAG_CHANGES[action]) {
      patchRows(uids, FLAG_CHANGES[action])
      if (message && uids.includes(message.uid)) {
        setMessage((current) => ({ ...current, ...FLAG_CHANGES[action] }))
        if (action === 'unread') closePane()
      }
    } else {
      setList((current) => ({ ...current, items: current.items.filter((row) => !uids.includes(row.uid)) }))
      if (message && uids.includes(message.uid)) closePane()
    }
    setSelected([])
    try {
      await changeEmails(path, uids, action)
      if (DONE[action]) push(DONE[action], 'success')
    } catch (err) {
      push(err.message, 'error')
    }
    if (action !== 'star' && action !== 'unstar') load({ quiet: true })
  }

  function answer(kind) {
    if (kind === 'forward') startCompose(forward(message, account), 'Forward')
    else startCompose(replyTo(message, account, kind === 'all'), kind === 'all' ? 'Reply to all' : 'Reply')
  }

  async function write(start = {}) {
    if (await leaveCompose()) startCompose(newEmail(account, start), 'New email')
  }

  // People to suggest: colleagues first, then everyone in the list on screen.
  const contacts = useMemo(() => {
    const me = { address: account.address }
    const seen = (list?.items || []).flatMap((row) => [...row.from, ...row.to])
    return addPeople([me, ...account.colleagues], seen).slice(1)
  }, [account, list?.items])

  const closeSettings = useCallback(() => setSettings(false), [])
  const closeDelete = useCallback(() => setDeleting(null), [])
  const items = list?.items
  const pages = list ? Math.max(1, Math.ceil(list.total / list.pageSize)) : 1
  const open = Boolean(compose || message)
  const refresh = () => load()

  if (!list && listError) {
    return <Alert type="error" title="Your email could not be loaded"><p>{listError}</p><Button variant="outline" size="sm" className="mt-3" onClick={refresh}>Try again</Button></Alert>
  }

  const folderButton = (item) => {
    const Icon = FOLDER_ICONS[item.role] || Folder
    const current = item.path === folder?.path
    return (
      <li key={item.path}>
        <button type="button" aria-current={current || undefined} onClick={() => show({ folder: item.path })} className={`flex min-h-11 w-full cursor-pointer items-center gap-3 px-3 text-left text-sm transition-colors ${current ? 'bg-primary-50 font-semibold text-primary' : 'text-ink hover:bg-cream'}`}>
          <Icon size={17} aria-hidden="true" className="shrink-0" />
          <span className="min-w-0 flex-1 truncate">{item.name}</span>
          {item.unread > 0 && !['trash', 'sent', 'drafts'].includes(item.role) && <span className="text-xs font-bold text-primary">{item.unread}<span className="sr-only"> unread</span></span>}
        </button>
      </li>
    )
  }

  return (
    <div ref={root} className="@container scroll-mt-24">
      <div className="card flex flex-col overflow-hidden @3xl:h-[calc(100dvh-19rem)] @3xl:min-h-140 @3xl:flex-row">
        {/* Folders and colleagues, on wide screens */}
        <nav aria-label="Email folders" className="hidden w-56 shrink-0 flex-col gap-5 overflow-y-auto border-r border-mist p-3 @5xl:flex">
          <Button onClick={() => write()}><PenLine size={16} aria-hidden="true" /> New email</Button>
          <ul>{list ? list.folders.map(folderButton) : <SkeletonBlock className="h-64 w-full" />}</ul>
          {account.colleagues.length > 0 && (
            <div className="border-t border-mist pt-4">
              <h3 className="px-3 text-xs font-semibold text-slate">Write to a colleague</h3>
              <ul className="mt-1">
                {account.colleagues.map((person) => (
                  <li key={person.address}>
                    <button type="button" title={person.address} onClick={() => write({ to: [{ name: person.name, address: person.address }] })} className="block min-h-11 w-full cursor-pointer px-3 py-1.5 text-left transition-colors hover:bg-cream">
                      <span className="block truncate text-sm text-ink">{person.name}</span>
                      {person.title && <span className="block truncate text-xs text-slate">{person.title}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </nav>

        {/* List */}
        <section aria-label="Emails" className={`min-w-0 flex-col @3xl:flex @3xl:w-88 @3xl:shrink-0 @3xl:border-r @3xl:border-mist ${open ? 'hidden' : 'flex'}`}>
          <div className="flex items-center gap-2 border-b border-mist p-2 @5xl:hidden">
            <Select aria-label="Folder" className="min-w-0 flex-1 py-2! font-semibold" value={folder?.path || ''} onChange={(event) => show({ folder: event.target.value })}>
              {list?.folders.map((item) => <option key={item.path} value={item.path}>{item.name}{item.unread > 0 && item.role === 'inbox' ? ` (${item.unread})` : ''}</option>)}
            </Select>
            <Button size="sm" onClick={() => write()}><PenLine size={15} aria-hidden="true" /> New email</Button>
          </div>
          <form role="search" className="relative border-b border-mist" onSubmit={(event) => { event.preventDefault(); show({ folder: folder?.path, show: where.show, q: search.trim() || undefined }) }}>
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate" aria-hidden="true" />
            <input type="search" enterKeyHint="search" aria-label="Search this folder" placeholder={`Search ${folder?.name || 'email'}`} maxLength={120} value={search} onChange={(event) => setSearch(event.target.value)} className="h-12 w-full bg-transparent pl-11 pr-12 text-base text-ink outline-none placeholder:text-slate focus:bg-cream [&::-webkit-search-cancel-button]:hidden" />
            {(search || where.q) && <IconButton icon={X} label="Clear search" className="absolute right-0.5 top-0.5" onClick={() => { setSearch(''); if (where.q) show({ folder: folder?.path, show: where.show }) }} />}
          </form>
          {selected.length > 0 ? (
            <div className="flex h-12 items-center border-b border-mist bg-primary-50 px-1" role="toolbar" aria-label="Selected emails">
              <IconButton icon={X} label="Clear selection" onClick={() => setSelected([])} />
              <span className="flex-1 text-sm font-semibold text-ink" aria-live="polite">{selected.length} selected</span>
              <IconButton icon={MailOpen} label="Mark as read" onClick={() => act(selected, 'read')} />
              <IconButton icon={Mail} label="Mark as unread" onClick={() => act(selected, 'unread')} />
              {['trash', 'junk', 'archive'].includes(role) && <IconButton icon={Inbox} label="Move to Inbox" onClick={() => act(selected, 'inbox')} />}
              {!['trash', 'junk', 'archive', 'drafts', 'sent'].includes(role) && <IconButton icon={Archive} label="Archive" onClick={() => act(selected, 'archive')} />}
              <IconButton icon={Trash2} danger label={['trash', 'junk'].includes(role) ? 'Delete for good' : 'Move to Trash'} onClick={() => act(selected, ['trash', 'junk'].includes(role) ? 'delete' : 'trash')} />
            </div>
          ) : (
            <div className="flex h-12 items-center border-b border-mist px-1">
              {[[undefined, 'All'], ['unread', 'Unread'], ['starred', 'Starred']].map(([value, label]) => (
                <button key={label} type="button" aria-pressed={where.show === value} onClick={() => show({ folder: folder?.path, q: where.q, show: value })} className={`h-11 cursor-pointer px-3 text-sm ${where.show === value ? 'font-semibold text-primary' : 'text-slate hover:text-ink'}`}>{label}</button>
              ))}
              <span className="flex-1" />
              <IconButton icon={RefreshCw} label="Check for new email" disabled={refreshing} iconClassName={refreshing ? 'animate-spin' : ''} onClick={refresh} />
              <IconButton icon={Settings} label="Email settings" onClick={() => setSettings(true)} />
            </div>
          )}
          <div className="min-h-96 flex-1 overflow-y-auto">
            {listError && <Alert type="error" className="m-3"><p>{listError}</p><Button variant="outline" size="sm" className="mt-2" onClick={refresh}>Try again</Button></Alert>}
            {!items && !listError && <ListSkeleton />}
            {items?.length === 0 && <p className="px-6 py-14 text-center text-sm text-slate">{where.q ? `Nothing here matches “${where.q}”.` : where.show ? `No ${where.show} email here.` : EMPTY[role] || 'This folder is empty.'}</p>}
            {items?.length > 0 && (
              <ul className="divide-y divide-mist/70">
                {items.map((row) => (
                  <Row
                    key={row.uid}
                    item={row}
                    role={role}
                    open={message?.uid === row.uid && message.folder === list.folder}
                    selected={selected.includes(row.uid)}
                    onOpen={() => openMessage(row)}
                    onSelect={() => setSelected((current) => (current.includes(row.uid) ? current.filter((uid) => uid !== row.uid) : [...current, row.uid]))}
                    onStar={() => act([row.uid], row.starred ? 'unstar' : 'star')}
                  />
                ))}
              </ul>
            )}
          </div>
          {pages > 1 && (
            <div className="flex items-center justify-between border-t border-mist px-1">
              <IconButton icon={ChevronLeft} label="Newer emails" disabled={where.page === 1} onClick={() => { show({ ...where, folder: folder?.path, page: where.page - 1 }) }} />
              <span className="text-xs text-slate">Page {where.page} of {pages}</span>
              <IconButton icon={ChevronRight} label="Older emails" disabled={where.page >= pages} onClick={() => { show({ ...where, folder: folder?.path, page: where.page + 1 }) }} />
            </div>
          )}
        </section>

        {/* Reading and writing */}
        <div className={`min-w-0 flex-1 ${open ? '' : 'hidden @3xl:block'}`}>
          {compose ? (
            <Compose key={compose.key} start={compose.start} title={compose.title} account={account} contacts={contacts} handle={composer} onDone={finishCompose} />
          ) : message ? (
            <MessageView
              item={message}
              role={role}
              account={account}
              error={messageError}
              onRetry={() => openMessage(message)}
              onBack={closePane}
              onAction={(action) => act([message.uid], action)}
              onReply={answer}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-slate">
              <Mail size={30} className="text-primary" aria-hidden="true" />
              <p className="text-sm">Choose an email to read it here.</p>
            </div>
          )}
        </div>
      </div>

      {settings && <MailSettings account={account} onClose={closeSettings} onSaved={(next) => { setSettings(false); setAccount(next) }} />}
      {deleting && <DeleteDialog count={deleting.length} onClose={closeDelete} onConfirm={() => { setDeleting(null); act(deleting, 'delete', true) }} />}
    </div>
  )
}

/** `request` starts a new email, for example a reply to a website message. */
export default function Mailbox({ visible = true, request, onRequestTaken, onUnread }) {
  const [account, setAccount] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError('')
    try {
      setAccount(await api.get('/mail'))
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => { load() }, [load])

  if (error) return <Alert type="error" title="Your email could not be loaded"><p>{error}</p><Button variant="outline" size="sm" className="mt-3" onClick={load}>Try again</Button></Alert>
  if (!account) return <div role="status" aria-label="Loading your email"><SkeletonBlock className="h-140 w-full" /></div>
  if (!account.connected) return <ConnectMailbox account={account} onConnected={setAccount} />
  return <MailClient account={account} setAccount={setAccount} visible={visible} request={request} onRequestTaken={onRequestTaken} onUnread={onUnread} onDisconnected={load} />
}
