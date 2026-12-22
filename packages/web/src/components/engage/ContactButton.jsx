import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { MessageCircle, X } from 'lucide-react'
import { useContent } from '../../context/ContentContext.jsx'
import { IS_PREVIEW } from '../../lib/preview.js'
import { Link } from '../ui/SmartLink.jsx'
import { contactWays, useAtTop } from './corner.js'

/** Floating button with every way to reach the company. `aside` hides it on phones. */
export default function ContactButton({ content, aside }) {
  const { global } = useContent().site
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [top, atTop] = useAtTop()
  const root = useRef(null)
  const button = useRef(null)

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (event) => !root.current?.contains(event.target) && setOpen(false)
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const ways = contactWays(content, global)

  return (
    <>
    <div ref={top} className="pointer-events-none absolute left-0 top-0 h-60 w-px" aria-hidden="true" />
    <div
      ref={root}
      data-edit={IS_PREVIEW ? 'popups.contact' : undefined}
      onBlur={(event) => event.relatedTarget && !root.current?.contains(event.relatedTarget) && setOpen(false)}
      className={`fixed bottom-4 right-4 z-40 sm:bottom-5 sm:right-5 ${aside || (atTop && !IS_PREVIEW) ? 'max-sm:hidden' : 'max-sm:animate-pop'}`}
    >
      {open && (
        <div id="contact-options" className="absolute bottom-full right-0 mb-3 w-72 max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-var(--nav-h)-6rem)] animate-pop overflow-y-auto border-t-4 border-primary bg-white shadow-pop">
          <div className="px-5 pb-3 pt-4">
            <p className="font-heading text-lg font-semibold text-ink">{content.title}</p>
            {content.lead && <p className="mt-0.5 text-sm text-slate">{content.lead}</p>}
          </div>
          <ul className="divide-y divide-mist border-t border-mist">
            {ways.map(({ icon: Glyph, label, detail, to }) => (
              <li key={label}>
                <Link to={to} onClick={() => setOpen(false)} className="group flex min-h-13 items-center gap-3 px-5 py-2 transition-colors hover:bg-primary-50">
                  <Glyph size={19} aria-hidden="true" className="icon-tile shrink-0 text-primary" />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{label}</span>
                    {detail && <span className="block truncate text-xs text-slate">{detail}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <span className="relative block">
        {/* Three soft rings, then it stays still. */}
        <span className="absolute inset-0 bg-primary opacity-0 motion-safe:animate-ring" aria-hidden="true" />
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls={open ? 'contact-options' : undefined}
          aria-label={content.buttonLabel || content.title || 'Contact us'}
          onClick={() => setOpen((value) => !value)}
          className="btn btn-primary h-14 min-w-14 px-4 shadow-pop"
        >
          {open ? <X size={22} aria-hidden="true" /> : <MessageCircle size={22} aria-hidden="true" />}
          {content.buttonLabel && <span className="hidden sm:inline">{content.buttonLabel}</span>}
        </button>
      </span>
    </div>
    </>
  )
}
