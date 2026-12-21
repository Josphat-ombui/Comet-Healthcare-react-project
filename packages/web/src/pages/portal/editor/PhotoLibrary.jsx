import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check, ImageUp, Search, Trash2 } from 'lucide-react'
import Alert, { Spinner } from '../../../components/ui/Alert.jsx'
import Button from '../../../components/ui/Button.jsx'
import Modal from '../../../components/ui/Modal.jsx'
import { DEFAULT_SITE_CONTENT } from '../../../content/index.js'
import { isObject } from '../../../content/model.js'
import { useToast } from '../../../context/ToastContext.jsx'
import { api } from '../../../lib/api.js'
import { thumbnail } from '../../../lib/media.js'
import { uploadPhoto } from './photos.js'

/** What is on each photo, from the descriptions used on the website. */
function describePhotos(node, out = new Map()) {
  if (Array.isArray(node)) node.forEach((item) => describePhotos(item, out))
  else if (isObject(node)) {
    const words = node.imageAlt || node.alt || (typeof node.name === 'string' && node.name)
    if (typeof node.image === 'string' && words && !out.has(node.image)) out.set(node.image, words)
    Object.values(node).forEach((item) => describePhotos(item, out))
  }
  return out
}

const DESCRIPTIONS = describePhotos(DEFAULT_SITE_CONTENT)

/** All photos. With `onPick` a photo is chosen; without it the library is managed. */
export default function PhotoLibrary({ open, onClose, onPick, current = '' }) {
  const { push } = useToast()
  const [photos, setPhotos] = useState(null)
  const [error, setError] = useState('')
  const [term, setTerm] = useState('')
  const [uploading, setUploading] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [asking, setAsking] = useState(null)
  const input = useRef(null)

  useEffect(() => {
    if (!open) return
    setError('')
    setTerm('')
    setAsking(null)
    api.get('/admin/photos').then((res) => setPhotos(res.items)).catch((err) => setError(err.message))
  }, [open])

  const upload = useCallback(async (files) => {
    const list = [...files]
    if (!list.length) return
    setError('')
    setUploading(list.length)
    const added = []
    const failed = []
    for (const file of list) {
      try {
        added.unshift(await uploadPhoto(file))
      } catch (err) {
        failed.push(err.message)
      }
      setUploading((left) => left - 1)
    }
    if (added.length) setPhotos((items) => [...added, ...(items || [])])
    if (failed.length) setError(failed.join(' '))
    else if (onPick && added.length === 1) onPick(added[0])
    else push(added.length === 1 ? 'Photo added.' : `${added.length} photos added.`)
  }, [onPick, push])

  const remove = async (photo) => {
    setAsking(null)
    try {
      await api.delete(`/admin/photos/${photo.id}`)
      setPhotos((items) => items.filter((item) => item.id !== photo.id))
      push('Photo deleted.')
    } catch (err) {
      push(err.message, 'error')
    }
  }

  const shown = useMemo(() => {
    const words = term.trim().toLowerCase()
    return (photos || []).filter((photo) => `${photo.name} ${DESCRIPTIONS.get(photo.url) || ''}`.toLowerCase().includes(words))
  }, [photos, term])

  return (
    <Modal open={open} onClose={onClose} title={onPick ? 'Choose a photo' : 'Your photos'} labelledBy="photo-library-title" wide>
      <div
        onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false) }}
        onDrop={(event) => { event.preventDefault(); setDragging(false); upload(event.dataTransfer.files) }}
      >
        <button
          type="button"
          onClick={() => input.current.click()}
          disabled={uploading > 0}
          className={`flex w-full items-center justify-center gap-4 border-2 border-dashed px-5 py-6 text-left transition-colors ${dragging ? 'border-primary bg-primary-100' : 'border-primary-200 bg-ice hover:border-primary hover:bg-primary-50'}`}
        >
          {uploading > 0 ? <Spinner label={`Adding photos, ${uploading} to go…`} /> : (
            <>
              <ImageUp size={28} aria-hidden="true" className="shrink-0 text-primary" />
              <span>
                <span className="block font-heading font-semibold text-ink">Upload from your phone or computer</span>
                <span className="mt-0.5 block text-sm text-slate">Any size works. You can also drop photos here.</span>
              </span>
            </>
          )}
        </button>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(event) => { upload(event.target.files); event.target.value = '' }} />

        {error && <div className="mt-4"><Alert type="error">{error}</Alert></div>}

        <label className="relative mt-5 block">
          <span className="sr-only">Search photos</span>
          <Search size={17} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-slate" />
          <input className="input !pl-11" placeholder="Search, for example laboratory or tablets" value={term} onChange={(event) => setTerm(event.target.value)} />
        </label>

        {!photos && !error && <div className="py-16 text-center"><Spinner label="Loading photos…" /></div>}
        {photos && !shown.length && <p className="py-12 text-center text-slate">No photos match “{term}”.</p>}

        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((photo) => {
            const words = DESCRIPTIONS.get(photo.url) || photo.name.replace(/\.\w+$/, '')
            const selected = photo.url === current
            const picture = (
              <>
                <img src={thumbnail(photo.url)} alt="" loading="lazy" className="aspect-[4/3] w-full bg-ice object-cover" />
                <span className="line-clamp-2 min-h-11 px-3 py-2 text-left text-xs leading-snug text-ink">{words}</span>
                {selected && <span className="absolute left-2 top-2 inline-flex items-center gap-1 bg-primary px-2 py-1 text-xs font-semibold text-white"><Check size={13} aria-hidden="true" /> In use here</span>}
              </>
            )
            return (
              <li key={photo.url} className={`relative border bg-white ${selected ? 'border-primary ring-2 ring-primary' : 'border-mist'}`}>
                {onPick
                  ? <button type="button" onClick={() => onPick(photo)} aria-label={`Use this photo: ${words}`} className="block w-full transition-shadow hover:shadow-card-hover">{picture}</button>
                  : picture}
                {photo.id && (asking === photo.id ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/95 p-3 text-center text-sm font-semibold text-ink">
                    Delete this photo?
                    <span className="flex gap-2">
                      <Button size="sm" variant="danger" onClick={() => remove(photo)}>Delete</Button>
                      <Button size="sm" variant="ghost" onClick={() => setAsking(null)}>Keep</Button>
                    </span>
                  </div>
                ) : (
                  <button type="button" onClick={() => setAsking(photo.id)} aria-label={`Delete photo ${words}`} className="absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center bg-white text-slate shadow-card hover:text-danger">
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                ))}
              </li>
            )
          })}
        </ul>
      </div>
    </Modal>
  )
}
