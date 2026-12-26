import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import ScienceArt, { hasDrawing } from '../../../components/art/ScienceArt.jsx'

/** A drawing picked by eye: the chosen one, and all of them when asked. */
export function DrawingPicker({ ref, label, value, choices, onChoose }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const name = choices[value] || 'Choose a drawing'
  return (
    <div>
      <span className="label" id={id}>{label}</span>
      <button ref={ref} type="button" aria-expanded={open} aria-labelledby={`${id} ${id}-name`} onClick={() => setOpen(!open)} className="flex min-h-16 w-full items-center gap-4 border border-mist bg-white p-2 pr-4 text-left hover:border-primary">
        <span className="flex h-14 w-24 shrink-0 items-center justify-center bg-ice p-2 text-primary">
          {hasDrawing(value) ? <ScienceArt kind={value} className="thumb-art" /> : <span aria-hidden="true" className="h-px w-8 bg-slate/50" />}
        </span>
        <span id={`${id}-name`} className="min-w-0 flex-1 text-sm font-semibold text-ink">{name}</span>
        <ChevronDown size={17} aria-hidden="true" className={`shrink-0 text-slate transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div role="group" aria-label={`Choose: ${label}`} className="relative mt-2 grid max-h-96 grid-cols-2 gap-1.5 overflow-y-auto border border-mist bg-cream p-2 sm:grid-cols-3">
          {Object.entries(choices).map(([kind, words]) => (
            <button key={kind} type="button" aria-pressed={kind === value} onClick={() => { onChoose(kind); setOpen(false) }} className={`flex min-h-24 flex-col items-center justify-between gap-1 border-2 bg-white p-2 text-center text-xs font-semibold ${kind === value ? 'border-primary text-primary' : 'border-white text-slate hover:border-primary-300 hover:text-primary'}`}>
              <span className="flex min-h-12 w-full flex-1 items-center justify-center text-primary">
                {hasDrawing(kind) ? <ScienceArt kind={kind} className="thumb-art" /> : <span aria-hidden="true" className="h-px w-8 bg-slate/50" />}
              </span>
              {words}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const TONE_CLASSES = { white: 'bg-white', tint: 'bg-ice', deep: 'bg-primary-deeper', brand: 'bg-primary' }

/** The background of a section, in the colours of the website. */
export function TonePicker({ ref, label, value, choices, onChoose }) {
  return (
    <div ref={ref} tabIndex={-1} role="group" aria-label={label}>
      <span className="label">{label}</span>
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(choices).map(([tone, name]) => (
          <button key={tone} type="button" aria-pressed={tone === value} onClick={() => onChoose(tone)} className={`flex min-h-12 items-center gap-3 border-2 bg-white p-2 text-left text-sm font-semibold ${tone === value ? 'border-primary text-primary' : 'border-mist text-ink hover:border-primary-300'}`}>
            <span aria-hidden="true" className={`h-8 w-10 shrink-0 border border-mist ${TONE_CLASSES[tone]}`} /> {name}
          </button>
        ))}
      </div>
    </div>
  )
}
