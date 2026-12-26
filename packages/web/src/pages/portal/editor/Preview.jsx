import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Monitor, Smartphone, Tablet } from 'lucide-react'
import { diffContent } from '../../../content/model.js'

const SIZES = { desktop: 1280, tablet: 820, phone: 390 }

/**
 * The real website with the unpublished changes. `show` is { url, section }:
 * the page and block to bring into view. `field` is { field, value, section }:
 * the field in use, whose words or photo are marked. Clicks are reported to `onPick`.
 */
export default function Preview({ content, show, field, name, onPick, onPage }) {
  const frame = useRef(null)
  const pane = useRef(null)
  const [ready, setReady] = useState(0)
  const [device, setDevice] = useState('desktop')
  const [size, setSize] = useState({ width: 0, height: 0 })
  const changes = useMemo(() => diffContent(content), [content])
  const start = useRef(`${show.url}?edit-preview`)

  const send = useCallback((message) => {
    frame.current?.contentWindow?.postMessage(message, window.location.origin)
  }, [])

  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return
      if (event.data?.type === 'comet:ready') setReady((count) => count + 1)
      if (event.data?.type === 'comet:pick') onPick(event.data)
      if (event.data?.type === 'comet:page') onPage?.(event.data.url)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [onPick, onPage])

  useEffect(() => { if (ready) send({ type: 'comet:content', changes }) }, [ready, changes, send])

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ width, height })
    })
    observer.observe(pane.current)
    return () => observer.disconnect()
  }, [])

  // Hidden on phones while the form is open, and a hidden page cannot scroll.
  const visible = size.width > 0
  useEffect(() => { if (ready && visible) send({ type: 'comet:show', ...show }) }, [ready, visible, show, device, send])

  useEffect(() => { if (ready && visible) send({ type: 'comet:field', ...field }) }, [ready, visible, field, changes, device, send])

  // On a phone the preview already has the right width.
  const narrow = visible && size.width < 600
  const width = narrow ? size.width : SIZES[device]
  const scale = visible ? Math.min(1, size.width / width) : 1

  return (
    <div className="flex h-full min-h-0 flex-col bg-stone-soft">
      <div className="hidden items-center justify-between gap-4 border-b border-mist bg-white px-4 py-2 sm:flex">
        <p className="min-w-0 truncate text-sm text-slate"><span className="font-semibold text-ink">{name}</span> <span className="max-xl:hidden">Click any words or photo to change them.</span></p>
        <div className="flex shrink-0 border border-mist" role="group" aria-label="Preview size">
          {[['desktop', 'Computer', Monitor], ['tablet', 'Tablet', Tablet], ['phone', 'Phone', Smartphone]].map(([id, label, Glyph]) => (
            <button key={id} type="button" aria-pressed={device === id} onClick={() => setDevice(id)} className={`inline-flex min-h-11 items-center gap-2 px-3 text-sm font-semibold ${device === id ? 'bg-primary text-white' : 'text-slate hover:text-primary'}`}>
              <Glyph size={16} aria-hidden="true" /> <span className="max-xl:sr-only">{label}</span>
            </button>
          ))}
        </div>
      </div>
      <div ref={pane} className="relative min-h-0 flex-1 overflow-hidden">
        <iframe
          ref={frame}
          title="Preview of your website"
          src={start.current}
          className="absolute top-0 border-0 bg-white"
          style={{
            width,
            height: size.height / scale,
            left: Math.max(0, (size.width - width * scale) / 2),
            transform: `scale(${scale})`,
            transformOrigin: '0 0',
          }}
        />
      </div>
    </div>
  )
}
