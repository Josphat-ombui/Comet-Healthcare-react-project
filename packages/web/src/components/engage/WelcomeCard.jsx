import { useEffect, useState } from 'react'
import { ChevronRight, X } from 'lucide-react'
import { Icon } from '../../lib/icons.jsx'
import { IS_PREVIEW } from '../../lib/preview.js'
import { oneOf, pickEntry } from '../../lib/prompts.js'
import Photo from '../ui/Photo.jsx'
import { Link } from '../ui/SmartLink.jsx'

/** A small card in the corner. It never covers the page or takes the keyboard. */
export default function WelcomeCard({ content, entry, onClose }) {
  const [leaving, setLeaving] = useState(false)
  const [comes] = useState(() => ({ entry: pickEntry(entry), side: oneOf(['bottom-left', 'bottom-right']) }))
  const leave = () => setLeaving(true)

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && setLeaving(true)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // The card is gone when its short way out ends, or at once without movement.
  useEffect(() => {
    if (!leaving) return undefined
    const timer = setTimeout(onClose, 300)
    return () => clearTimeout(timer)
  }, [leaving, onClose])

  return (
    <section
      data-popup=""
      data-entry={comes.entry}
      data-side={comes.side}
      aria-labelledby="welcome-title"
      data-edit={IS_PREVIEW ? 'popups.welcome' : undefined}
      data-leaving={leaving || undefined}
      className={`fixed inset-x-3 bottom-3 z-40 max-h-[calc(100dvh-var(--nav-h)-1.5rem)]  overflow-y-auto overscroll-contain border-t-4 border-primary bg-white shadow-pop sm:w-96 low:bottom-3 low:left-3 low:right-auto ${comes.side === 'bottom-left' ? 'sm:bottom-5 sm:right-auto sm:left-5' : 'sm:bottom-24 sm:left-auto sm:right-5'}`}
    >
      {content.image && (
        <div className="hidden h-32 overflow-hidden bg-primary-100 sm:block low:hidden">
          <Photo src={content.image} sizes="384px" className="h-full w-full object-cover motion-safe:animate-settle" />
        </div>
      )}
      <button type="button" onClick={leave} aria-label="Close" className="absolute right-0 top-0 flex h-11 w-11 cursor-pointer items-center justify-center bg-white text-slate transition-colors hover:bg-primary-50 hover:text-primary">
        <X size={20} aria-hidden="true" />
      </button>
      <div className="p-4 sm:p-5 low:py-3">
        {content.eyebrow && <p className="eyebrow">{content.eyebrow}</p>}
        <h2 id="welcome-title" className="mt-1 pr-10 text-lg font-semibold leading-snug text-ink sm:text-xl">{content.title}</h2>
        {content.lead && <p className="mt-1.5 hidden text-sm leading-relaxed text-slate sm:block low:hidden">{content.lead}</p>}
        <ul className="mt-3 divide-y low:mt-1.5 divide-mist border-y border-mist">
          {content.links.map((link, i) => link.label && (
            <li key={i}>
              <Link to={link.to} onClick={onClose} className="group flex min-h-12 items-center gap-3 py-2 transition-colors hover:bg-primary-50">
                <span className="icon-tile flex max-[16rem]:hidden h-9 w-9 shrink-0 items-center justify-center bg-primary-50 text-primary group-hover:bg-primary group-hover:text-white">
                  <Icon name={link.icon} size={18} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink">{link.label}</span>
                  {link.desc && <span className="hidden text-xs text-slate sm:block low:hidden">{link.desc}</span>}
                </span>
                <ChevronRight size={17} aria-hidden="true" className="shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
        {content.closeLabel && (
          <button type="button" onClick={leave} className="-mb-2 mt-1 min-h-11 cursor-pointer text-sm font-semibold text-slate underline-offset-4 hover:text-primary hover:underline">
            {content.closeLabel}
          </button>
        )}
      </div>
    </section>
  )
}
