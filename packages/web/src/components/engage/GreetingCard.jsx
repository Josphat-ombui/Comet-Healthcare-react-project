import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { dayGreeting } from '../../lib/greeting.js'
import { IS_PREVIEW } from '../../lib/preview.js'
import { pickEntry } from '../../lib/prompts.js'
import Ring from './Ring.jsx'

const STAY = 40_000

/**
 * The assistant says hello beside the chat button. It never covers the page or
 * takes the keyboard, and it leaves by itself unless the visitor is on it.
 * `onAnswer` gets 'well', 'unwell' or nothing, and opens the chat.
 */
export default function GreetingCard({ content, name, fact, entry, openLabel, onAnswer, onClose }) {
  const [leaving, setLeaving] = useState(false)
  const [comes] = useState(() => pickEntry(entry))
  const [held, setHeld] = useState(false)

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
        <button type="button" onClick={() => setLeaving(true)} aria-label="Close" className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-white transition-colors hover:bg-white/15">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="p-4 low:px-4 low:py-2">
        <h2 id="greeting-title" className="text-lg font-semibold leading-snug text-ink low:text-base">{dayGreeting()}! {content.hello}</h2>
        {fact && (
          <p className="mt-3 low:mt-1.5 border-l-4 border-azure bg-ice px-3 py-2 text-sm leading-relaxed text-ink low:py-1 low:leading-snug">
            {fact.intro && <span className="block font-semibold text-primary">{fact.intro}</span>}
            {fact.quote}
          </p>
        )}
        {content.question && <p className="mt-3 font-semibold text-ink low:mt-1.5">{content.question}</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          {content.wellLabel && <button type="button" onClick={() => onAnswer('well')} className="btn btn-primary px-3.5">{content.wellLabel}</button>}
          {content.unwellLabel && <button type="button" onClick={() => onAnswer('unwell')} className="btn btn-secondary px-3.5">{content.unwellLabel}</button>}
        </div>
        {openLabel && <button type="button" onClick={() => onAnswer()} className="-mb-2 mt-1 min-h-11 cursor-pointer text-left text-sm font-semibold text-primary underline-offset-4 hover:underline low:hidden">{openLabel}</button>}
      </div>
    </section>
  )
}
