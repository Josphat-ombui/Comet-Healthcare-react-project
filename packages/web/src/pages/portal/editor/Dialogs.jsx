import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, ArrowRight, History, RotateCcw } from 'lucide-react'
import Alert, { Spinner } from '../../../components/ui/Alert.jsx'
import Button from '../../../components/ui/Button.jsx'
import Modal from '../../../components/ui/Modal.jsx'
import { contentProblems, resolveContent, unsupportedClaims } from '../../../content/model.js'
import { api } from '../../../lib/api.js'
import { thumbnail } from '../../../lib/media.js'
import { listChanges } from './changes.js'
import { describePath, partLabel } from './places.js'

const where = (path) => {
  const { place, section, field } = describePath(path)
  return [place, section, field].filter(Boolean).join(' › ')
}

const when = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })

/** Shows what will change for visitors, and anything to put right first. */
export function PublishDialog({ open, onClose, content, published, onPublish, onDiscard, onPath }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [discarding, setDiscarding] = useState(false)
  useEffect(() => { if (open) { setError(''); setDiscarding(false) } }, [open])
  const close = useCallback(() => { if (!busy) onClose() }, [busy, onClose])

  const groups = useMemo(() => (open ? listChanges(published, content) : []), [open, published, content])
  const problems = useMemo(() => (open ? contentProblems(content) : []), [open, content])
  const claims = useMemo(() => (open ? unsupportedClaims(content) : []), [open, content])

  const publish = async () => {
    setBusy(true)
    setError('')
    try {
      await onPublish()
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="Publish your changes?"
      labelledBy="publish-title"
      footer={discarding ? (
        <>
          <Button variant="ghost" onClick={() => setDiscarding(false)}>Keep my changes</Button>
          <Button variant="danger" onClick={() => { onDiscard(); onClose() }}>Remove all changes</Button>
        </>
      ) : (
        <>
          <Button variant="ghost" onClick={() => setDiscarding(true)} disabled={busy}>Start over</Button>
          <Button onClick={publish} loading={busy} disabled={busy || problems.length > 0}>Publish now</Button>
        </>
      )}
    >
      {discarding ? (
        <p className="text-slate">This takes the editor back to what visitors see now. If you change your mind, press Undo.</p>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {error && <Alert type="error">{error}</Alert>}
          {problems.length > 0 && (
            <div className="border-l-4 border-danger bg-danger-light p-4">
              <h4 className="font-semibold text-ink">Please fix this first</h4>
              <ul className="mt-2 grid gap-2">
                {problems.slice(0, 8).map((problem) => (
                  <li key={problem.path + problem.message}>
                    <button type="button" onClick={() => { onClose(); onPath(problem.path) }} className="text-left text-sm text-ink hover:text-primary">
                      <span className="font-semibold underline underline-offset-2">{where(problem.path)}</span><br />{problem.message}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {claims.length > 0 && (
            <div className="flex gap-3 border-l-4 border-warning bg-warning-light p-4 text-sm text-ink">
              <AlertTriangle size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-warning" />
              <div>
                <p>An ISO or HAZMAT certificate is mentioned here. Publish it only if Comet holds that certificate today.</p>
                {claims.slice(0, 5).map((claim) => <button key={claim.path} type="button" onClick={() => { onClose(); onPath(claim.path) }} className="mt-1 block text-left font-semibold underline underline-offset-2">{where(claim.path)}</button>)}
              </div>
            </div>
          )}
          <p className="text-slate">Visitors will see these changes within a minute. You can go back to an earlier version at any time.</p>
          {groups.map(({ place, items }) => (
            <section key={place}>
              <h4 className="font-heading font-semibold text-ink">{place}</h4>
              <ul className="mt-2 divide-y divide-mist border border-mist">
                {items.slice(0, 12).map((item, i) => (
                  <li key={item.path + item.where + i} className="p-3 text-sm">
                    <span className="font-semibold text-ink">{item.where}</span>
                    {'text' in item ? <span className="mt-1 flex items-center gap-3 text-slate">{item.photo && <img src={thumbnail(item.photo)} alt="" className="h-12 w-16 bg-ice object-cover" />}{item.text}</span> : (
                      <span className="mt-1 block">
                        <span className="line-clamp-2 text-slate line-through decoration-slate/50">{item.before || '(empty)'}</span>
                        <span className="line-clamp-3 text-ink">{item.after || '(empty)'}</span>
                      </span>
                    )}
                  </li>
                ))}
                {items.length > 12 && <li className="p-3 text-sm text-slate">and {items.length - 12} more</li>}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Modal>
  )
}

/** Published versions. Choosing one loads it into the editor; visitors see it after Publish. */
export function HistoryDialog({ open, onClose, live, onRestore }) {
  const [versions, setVersions] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)
  useEffect(() => {
    if (!open) return
    setError('')
    setVersions(null)
    api.get('/admin/content/versions').then((res) => setVersions(res.items)).catch((err) => setError(err.message))
  }, [open])

  const restore = async (version) => {
    setBusy(version.number)
    setError('')
    try {
      const { changes } = await api.get(`/admin/content/versions/${version.number}`)
      onRestore(resolveContent(changes), version)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Earlier versions" labelledBy="history-title">
      {error && <Alert type="error">{error}</Alert>}
      {!versions && !error && <div className="py-10 text-center"><Spinner label="Loading versions…" /></div>}
      {versions?.length === 0 && (
        <div className="py-8 text-center">
          <History size={30} aria-hidden="true" className="mx-auto text-primary" />
          <p className="mt-3 font-semibold text-ink">Nothing published yet</p>
          <p className="mt-1 text-sm text-slate">Each time you publish, that version is kept here.</p>
        </div>
      )}
      {versions?.length > 0 && (
        <>
          <p className="text-sm text-slate">Choose a version to load it into the editor. Look it over, then publish it.</p>
          <ul className="mt-4 grid gap-3">
            {versions.map((version) => (
              <li key={version.number} className="flex flex-wrap items-center gap-3 border border-mist p-4">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{version.number === 0 ? 'The original website' : when(version.createdAt)}</span>
                  <span className="mt-0.5 block text-sm text-slate">{version.number === 0 ? 'Before the first change' : [version.summary.map(partLabel).join(', '), version.author && `by ${version.author}`].filter(Boolean).join(' · ')}</span>
                </span>
                {version.number === live?.version
                  ? <span className="bg-success-light px-3 py-1.5 text-xs font-semibold text-success">Live now</span>
                  : <Button size="sm" variant="secondary" loading={busy === version.number} disabled={busy !== null} onClick={() => restore(version)}><RotateCcw size={14} aria-hidden="true" /> Go back to this</Button>}
              </li>
            ))}
          </ul>
        </>
      )}
    </Modal>
  )
}

/** Shown when another window or person saved in the meantime. */
export function ConflictDialog({ open, onReload }) {
  return (
    <Modal open={open} onClose={onReload} title="The website was edited somewhere else" labelledBy="conflict-title" footer={<Button onClick={onReload}>Show the latest version <ArrowRight size={16} aria-hidden="true" /></Button>}>
      <p className="text-slate">Another window or person saved changes while you were working here. To keep everyone’s work safe, your last change was not saved. Load the latest version, then make that change again.</p>
    </Modal>
  )
}
