import { useEffect, useState } from 'react'
import { ArrowRight, X } from 'lucide-react'
import { IS_PREVIEW } from '../../lib/preview.js'
import { promptLook } from '../../lib/prompts.js'
import { Link } from '../ui/SmartLink.jsx'
import PromptArt from './PromptArt.jsx'
import './prompts.css'

/**
 * One pop-up card. The parts are the same for every design; prompts.css gives
 * each design its own shape and layout, and PromptArt.jsx its drawing. It never
 * covers the page or takes the keyboard, and it leaves by itself after `stay`
 * milliseconds unless the visitor is reading it with the mouse or keyboard on it.
 */
export default function PromptCard({ item, index, stay, stopLabel, onClose, onStop }) {
  const [leaving, setLeaving] = useState(null) // What to do once the card has left.
  const [held, setHeld] = useState(false)
  const { design, side, palette } = promptLook(item, index)
  const leave = () => setLeaving(() => onClose)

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
      aria-labelledby="prompt-title"
      data-edit={IS_PREVIEW ? `popups.prompts.items.${index}` : undefined}
      data-design={design}
      data-side={side}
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
          {stopLabel && <button type="button" onClick={() => setLeaving(() => onStop)} className="prompt-stop">{stopLabel}</button>}
        </div>
        <button type="button" onClick={leave} aria-label="Close" className="prompt-x"><X size={18} aria-hidden="true" /></button>
      </div>
    </section>
  )
}
