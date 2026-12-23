import { useEffect, useState } from 'react'
import { ArrowRight, MessageCircle, Phone, X } from 'lucide-react'
import { dayGreeting } from '../../lib/greeting.js'
import { IS_PREVIEW } from '../../lib/preview.js'
import { pickEntry } from '../../lib/prompts.js'
import { contactHref } from '../../lib/site.js'
import { Link } from '../ui/SmartLink.jsx'
import Ring from './Ring.jsx'

const STAY = 40_000
const textLink = 'inline-flex min-h-11 items-center text-left text-sm font-semibold text-primary underline-offset-4 hover:underline'

/**
 * The assistant says hello beside the chat button. It never covers the page or
 * takes the keyboard, and it leaves by itself unless the visitor is on it.
 * It leads to a page, a form, the phone or, with `onAsk`, the chat.
 */
export default function GreetingCard({ content, name, tip, entry, callLabel, phone, onAsk, onClose }) {
  const [leaving, setLeaving] = useState(false)
  const [comes] = useState(() => pickEntry(entry))
  const [held, setHeld] = useState(false)
  const leave = () => setLeaving(true)

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && setLeaving(true)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (IS_PREVIEW || held) return undefined
    const timer = setTimeout(() => setLeaving(true), STAY)
    return () => clearTimeout(timer)
  }, [held])

  useEffect(() => {
    if (!leaving) return undefined
    const timer = setTimeout(onClose, 300)
    return () => clearTimeout(timer)
  }, [leaving, onClose])

  return (
    <section
      data-popup=""
      data-entry={comes}
      data-side="bottom-right"
      aria-labelledby="greeting-title"
      data-edit={IS_PREVIEW ? 'popups.greeting' : undefined}
      data-leaving={leaving || undefined}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setHeld(false)}
      className="fixed inset-x-3 bottom-3 z-40 max-h-[calc(100dvh-var(--nav-h)-1.5rem)] overflow-y-auto overscroll-contain bg-white shadow-pop sm:left-auto sm:bottom-24 sm:right-5 sm:max-h-[calc(100dvh-var(--nav-h)-7.5rem)] sm:w-[23rem] low:bottom-3 low:left-3 low:right-auto low:max-h-[calc(100dvh-var(--nav-h)-1.5rem)] low:w-[min(30rem,60vw)]"
    >
      <div className="sticky top-0 z-10 flex items-center gap-3 bg-primary-deeper py-1 low:py-0 pl-4 pr-1 text-white">
        <Ring size={28} className="text-azure motion-safe:animate-pop" />
        <p className="min-w-0 flex-1 truncate text-sm font-semibold">{name}</p>
        <button type="button" onClick={leave} aria-label="Close" className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-white transition-colors hover:bg-white/15">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="p-4 low:px-4 low:py-2">
        <h2 id="greeting-title" className="text-lg font-semibold leading-snug text-ink low:text-base">{dayGreeting()}! {content.hello}</h2>
        {tip && (
          <div className="mt-3 border-l-4 border-azure bg-ice px-3 pt-2 text-sm leading-relaxed text-ink low:hidden">
            {tip.title && <p className="font-semibold text-primary">{tip.title}</p>}
            <p>{tip.body}</p>
            <Link cta={tip.link} onClick={leave} className={`${textLink} gap-1.5`}>{tip.link.label} <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
        )}
        {content.question && <p className="mt-3 font-semibold text-ink low:mt-1.5">{content.question}</p>}
        <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(9.25rem,1fr))] gap-2 low:grid-cols-2">
          {content.actions.filter(({ label }) => label).map((action, i) => (
            <Link key={i} to={action.to} onClick={leave} className={`btn px-2 ${i ? 'btn-secondary' : 'btn-primary'}`}>{action.label}</Link>
          ))}
        </div>
        <div className="-mb-2 mt-1 flex flex-wrap gap-x-5">
          {content.openLabel && <button type="button" onClick={onAsk} className={`${textLink} cursor-pointer gap-2`}><MessageCircle size={16} aria-hidden="true" /> {content.openLabel}</button>}
          {callLabel && phone && <a href={contactHref(phone)} onClick={leave} className={`${textLink} gap-2`}><Phone size={16} aria-hidden="true" /> {callLabel}</a>}
        </div>
      </div>
    </section>
  )
}
