import { useEffect, useRef } from 'react'
import { molecules } from '../../lib/molecules.js'
import { watchOnScreen } from '../../lib/onScreen.js'
import { Blister, Carbon, Control, Dissolution, Glass, Helix, Lattice, Molecule, Press, Stability, Tablets, Titration, Trace } from './drawings.jsx'
import { Cartons, Dryer, Filling, Granulator, Paddle, Plan, Record, Schedule } from './process.jsx'

/** Every drawing with its width and height, and where it starts when it is one part of a longer one. */
export const DRAWINGS = {
  carbon: [Carbon, 440, 220],
  lattice: [Lattice, 330, 280],
  helix: [Helix, 720, 120],
  glass: [Glass, 300, 246],
  tablets: [Tablets, 330, 250],
  trace: [Trace, 720, 206],
  dissolution: [Dissolution, 530, 220],
  stability: [Stability, 710, 226],
  control: [Control, 750, 200],
  titration: [Titration, 384, 226],
  press: [Press, 720, 240],
  blister: [Blister, 360, 160],
  granulator: [Granulator, 320, 246],
  dryer: [Dryer, 240, 242],
  filling: [Filling, 720, 184],
  paddle: [Paddle, 420, 214],
  record: [Record, 246, 232],
  cartons: [Cartons, 660, 230],
  plan: [Plan, 760, 200],
  schedule: [Schedule, 300, 214],
  compress: [Press, 384, 240, 240],
  fill: [Filling, 324, 184, 126],
  label: [Filling, 288, 184, 414],
}

/** False for a section without a drawing. */
export const hasDrawing = (kind) => Object.hasOwn(DRAWINGS, kind) || Object.hasOwn(molecules, kind)

/** Long drawings, such as a line of machines or a chart, need the width of a text column to be read. */
export const isLong = (kind) => Object.hasOwn(DRAWINGS, kind) && DRAWINGS[kind][1] > 2.3 * DRAWINGS[kind][2]

/**
 * A drawing, by its name above or a medicine in lib/molecules.js. It takes the size of its place and
 * the colours of the theme, stands in the flow of the page so it never lies under words, and is
 * hidden from screen readers. `band` lets a wide one run on past the edge of a phone instead of
 * shrinking; without a known name there is no drawing; `named` writes the medicine and its formula under a molecule.
 */
export default function ScienceArt({ kind, className = '', band = false, named = false }) {
  const ref = useRef(null)
  const known = hasDrawing(kind)
  useEffect(() => (known ? watchOnScreen(ref.current) : undefined), [known])
  if (!known) return null
  const molecule = Object.hasOwn(molecules, kind) ? molecules[kind] : null
  const [Drawing, width, height, from = 0] = molecule ? [Molecule, ...molecule.size] : DRAWINGS[kind]
  return (
    <div ref={ref} aria-hidden="true" data-art={kind} className={`art ${band ? 'art-band' : ''} ${className}`} style={{ '--art-w': width, '--art-h': height }}>
      <svg viewBox={`${from} 0 ${width} ${height}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false">
        <Drawing name={kind} />
      </svg>
      {named && molecule && <p className="art-name">{molecule.label} <span>{molecule.formula}</span></p>}
    </div>
  )
}
