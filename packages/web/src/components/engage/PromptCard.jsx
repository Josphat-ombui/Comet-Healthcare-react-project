import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, MessageCircle, Phone, X } from 'lucide-react'
import { IS_PREVIEW } from '../../lib/preview.js'
import { pickEntry, promptLook, sidesToTry } from '../../lib/prompts.js'
import { contactHref } from '../../lib/site.js'
import { cardColours } from '../../lib/theme.js'
import { useContent } from '../../context/ContentContext.jsx'
import { Link } from '../ui/SmartLink.jsx'
import { coversForm } from './busy.js'
import PromptArt from './PromptArt.jsx'
import './prompts.css'

/**
 * One pop-up card. The parts are the same for every design; prompts.css gives
 * each design its own shape and layout, and PromptArt.jsx its drawing. It never
 * covers the page or takes the keyboard, and it leaves by itself after `stay`
 * milliseconds unless the visitor is reading it with the mouse or keyboard on it.
 * With `item.help` it also offers the phone and, with `onAsk`, the chat.
 * It looks for a side where it covers no form, and leaves when one comes under it.
 */
export default function PromptCard({ item, index, entry, stay, stopLabel, callLabel, phone, askLabel, onAsk, onClose, onStop, onPlaced, onBlocked }) {
  const [leaving, setLeaving] = useState(null) // What to do once the card has left.
  const [held, setHeld] = useState(false)
  const [comes] = useState(() => ({ entry: pickEntry(entry), sides: sidesToTry(item.side) }))
  const [tried, setTried] = useState(0)
  const popup = useRef(null)
  const { look } = useContent()
  const { design, palette } = promptLook(item, cardColours(look))
  const leave = () => setLeaving(() => onClose)

  // Before it is painted: try the next side, or come back later.
  useLayoutEffect(() => {
    if (IS_PREVIEW || !coversForm(popup.current)) onPlaced()
    else if (tried + 1 < comes.sides.length) setTried(tried + 1)
    else onBlocked()
    // Only once for each side: the callbacks change while the card is open.
  }, [tried])

  // Scrolling, or a new step of a booking, can bring a form under the card.
  useEffect(() => {
    if (IS_PREVIEW) return undefined
    const timer = setInterval(() => popup.current && coversForm(popup.current) && setLeaving(() => onClose), 250)
    return () => clearInterval(timer)
  }, [onClose])

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && setLeaving(() => onClose)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    if (IS_PREVIEW || held || stay === Infinity) return undefined
    const timer = setTimeout(() => setLeaving(() => onClose), stay)
    return () => clearTimeout(timer)
  }, [held, stay, onClose])

  useEffect(() => {
    if (!leaving) return undefined
    const timer = setTimeout(leaving, 300)
    return () => clearTimeout(timer)
  }, [leaving])

  const colours = Object.fromEntries(['a', 'b', 'c', 'hi', 'tint', 'deep'].map((name) => [`--${name}`, palette[name]]))
  return (
    <section
      ref={popup}
      data-popup=""
      data-entry={comes.entry}
      aria-labelledby="prompt-title"
      data-edit={IS_PREVIEW ? `popups.prompts.items.${index}` : undefined}
      data-design={design}
      data-side={comes.sides[tried]}
      data-leaving={leaving ? true : undefined}
      className="prompt"
      style={colours}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setHeld(false)}
    >
      <div className="prompt-card">
        <PromptArt design={design} />
        <div className="prompt-words">
          {item.eyebrow && <p className="prompt-eyebrow">{item.eyebrow}</p>}
          <h2 id="prompt-title">{item.title}</h2>
          {item.body && <p className="prompt-body">{item.body}</p>}
          <div className="prompt-actions">
            <Link cta={item.primary} onClick={leave} className="prompt-go">{item.primary.label} <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link cta={item.secondary} onClick={leave} className="prompt-more">{item.secondary.label}</Link>
          </div>
          {item.help && (
            <div className="prompt-help">
              {callLabel && phone && <a href={contactHref(phone)} onClick={leave}><Phone size={15} aria-hidden="true" /> {callLabel}</a>}
              {askLabel && onAsk && <button type="button" onClick={onAsk}><MessageCircle size={15} aria-hidden="true" /> {askLabel}</button>}
            </div>
          )}
          {stopLabel && <button type="button" onClick={() => setLeaving(() => onStop)} className="prompt-stop">{stopLabel}</button>}
        </div>
        <button type="button" onClick={leave} aria-label="Close" className="prompt-x"><X size={18} aria-hidden="true" /></button>
      </div>
    </section>
  )
}
