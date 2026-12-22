// Line drawings from the laboratory for the edges of sections: the molecules in
// Comet's own medicines, carbon bonding, DNA, glassware, tablets and test
// curves. They are decoration, so they sit behind the content, ignore the mouse
// and are hidden from screen readers. Movement is in styles/science.css.
import { useEffect, useRef } from 'react'
import { molecules } from '../lib/molecules.js'
import { revealWhenSeen } from '../lib/reveal.js'

const range = (count) => Array.from({ length: count }, (_, i) => i)
const round = (n) => Math.round(n * 10) / 10
const order = (i) => ({ '--i': i })
// Six corners of a hexagon with a corner at the top.
const corners = (x, y, r) => range(6).map((i) => {
  const a = (Math.PI / 3) * i - Math.PI / 2
  return [round(x + r * Math.cos(a)), round(y + r * Math.sin(a))]
})
const closed = (points) => `M${points.map((p) => p.join(' ')).join('L')}Z`

/** One line that draws itself. `i` is its turn. */
const Line = ({ d, i = 0, ...rest }) => <path d={d} pathLength="1" className="art-line" style={order(i)} {...rest} />

function Molecule({ name }) {
  const { bonds, atoms, joints } = molecules[name]
  return (
    <>
      {bonds.map(([x1, y1, x2, y2], i) => <Line key={i} i={i} d={`M${x1} ${y1}L${x2} ${y2}`} />)}
      {joints.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" className="art-pop art-fill" style={order(i)} />)}
      {atoms.map(([x, y, letters, anchor], i) => (
        // The atom's own letter stays on the end of the bond; hydrogens go outwards.
        <text key={i} x={anchor === 'start' ? x - 6 : anchor === 'end' ? x + 6 : x} y={y + 5.5} textAnchor={anchor} className="art-pop art-atom" style={order(i * 3 + 4)}>
          {letters}
        </text>
      ))}
    </>
  )
}

// Hexane as balls and sticks: every carbon holds four bonds.
const CHAIN = range(6).map((i) => [70 + i * 58, i % 2 ? 92 : 128])
const HYDROGENS = CHAIN.flatMap(([x, y], i) => {
  const out = i % 2 ? -1 : 1
  const side = [[x - 17, y + out * 42], [x + 17, y + out * 42]]
  if (i === 0) side.push([x - 44, y - 14])
  if (i === CHAIN.length - 1) side.push([x + 44, y + 14])
  return side.map((to) => ({ from: [x, y], to }))
})
function Carbon() {
  return (
    <>
      {HYDROGENS.map(({ from, to }, i) => <Line key={i} i={i} d={`M${from.join(' ')}L${to.join(' ')}`} />)}
      {CHAIN.slice(1).map((p, i) => <Line key={i} i={i * 2} d={`M${CHAIN[i].join(' ')}L${p.join(' ')}`} strokeWidth="5" />)}
      {HYDROGENS.map(({ to }, i) => <circle key={i} cx={to[0]} cy={to[1]} r="8" className="art-pop art-ball" style={order(i + 4)} />)}
      {CHAIN.map(([x, y], i) => (
        <g key={i} className="art-pop" style={order(i * 2)}>
          <circle cx={x} cy={y} r="16" className="art-ball art-carbon" />
          <text x={x} y={y + 5} textAnchor="middle" className="art-atom art-small">C</text>
        </g>
      ))}
    </>
  )
}

// A sheet of carbon rings that thins out towards the page.
const CELLS = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 1], [1, 2], [1, 3], [1, 4], [2, 2], [2, 3], [2, 4], [3, 3], [3, 4], [4, 4]]
  .map(([row, col]) => [col * 69.3 + (row % 2) * 34.6 - 10, row * 60 + 50])
function Lattice() {
  return (
    <>
      {CELLS.map(([x, y], i) => <Line key={i} i={i * 2} d={closed(corners(x, y, 40))} />)}
      {[2, 6, 9, 12].map((n, i) => <path key={n} d={closed(corners(...CELLS[n], 31))} className="art-pop art-tint" style={order(i * 5 + 8)} />)}
      {CELLS.flatMap(([x, y], i) => corners(x, y, 40).slice(0, 2).map(([cx, cy], n) => (
        <circle key={`${i}-${n}`} cx={cx} cy={cy} r="3.5" className="art-pop art-fill" style={order(i * 2)} />
      )))}
    </>
  )
}

const strand = (shift) => `M${range(121).map((i) => `${round(60 + 44 * Math.sin((i / 20) * Math.PI + shift))} ${i * 6}`).join('L')}`
const RUNGS = range(48).map((i) => i * 15 + 7).map((y) => [44 * Math.sin((y / 120) * Math.PI), y]).filter(([x]) => Math.abs(x) > 12)
function Helix() {
  return (
    <g className="art-slide">
      {RUNGS.map(([x, y], i) => (
        <g key={i} className="art-pop" style={order(i % 24)}>
          <path d={`M${round(60 - x)} ${y}H${round(60 + x)}`} strokeWidth="1.5" />
          <circle cx={round(60 - x)} cy={y} r="3.5" className="art-fill" />
          <circle cx={round(60 + x)} cy={y} r="3.5" className="art-fill" />
        </g>
      ))}
      <path d={strand(0)} pathLength="1" className="art-line art-long" />
      <path d={strand(Math.PI)} pathLength="1" className="art-line art-long" />
    </g>
  )
}

const BUBBLES = [[104, 208, 6], [128, 190, 4], [88, 184, 4], [118, 160, 5], [108, 128, 3.5], [112, 96, 5], [250, 190, 4], [256, 160, 5], [248, 132, 3.5]]
function Glass() {
  return (
    <>
      <path d="M69 170L46 216Q38 236 58 236H166Q186 236 178 216L155 170Z" className="art-pop art-tint" />
      <path d="M237 150V218A15 15 0 0 0 267 218V150Z" className="art-pop art-tint" style={order(6)} />
      <Line d="M92 40V124L46 216Q38 236 58 236H166Q186 236 178 216L132 124V40" />
      <Line d="M84 40H140" i={4} />
      <Line d="M69 170H155" i={10} />
      <Line d="M237 70V218A15 15 0 0 0 267 218V70" i={6} />
      <Line d="M230 70H274" i={9} />
      <Line d="M237 150H267" i={14} />
      {range(4).map((i) => <Line key={i} i={12 + i} d={`M${170 - i * 9} ${204 - i * 18}h-14`} />)}
      <g className="art-rise">
        {BUBBLES.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} className="art-pop" style={order(i * 3 + 12)} />)}
      </g>
    </>
  )
}

const PILLS = [[70, 74, -32, 'capsule'], [186, 52, 0, 'tablet'], [270, 120, 28, 'capsule'], [122, 168, 0, 'tablet'], [226, 200, -18, 'capsule'], [52, 214, 0, 'small']]
function Tablets() {
  return PILLS.map(([x, y, turn, shape], i) => (
    <g key={i} transform={`translate(${x} ${y}) rotate(${turn})`}>
      <g className="art-pop art-turn" style={order(i * 5)}>
        {shape === 'capsule' ? (
          <>
            <path d="M0 -19H-29A19 19 0 0 0 -29 19H0Z" className="art-tint" />
            <rect x="-48" y="-19" width="96" height="38" rx="19" />
            <path d="M0 -19V19M14 -10H28" />
          </>
        ) : (
          <>
            <circle r={shape === 'small' ? 20 : 31} className="art-tint" />
            <circle r={shape === 'small' ? 20 : 31} />
            <path d={shape === 'small' ? 'M-13 0H13' : 'M-23 0H23M0 -23V23'} />
          </>
        )}
      </g>
    </g>
  ))
}

// The curve a laboratory reads when it separates and measures a sample.
const PEAKS = [[110, 40, 9], [210, 118, 11], [285, 62, 9], [420, 150, 13], [520, 34, 10], [610, 84, 12]]
const TRACE = `M${range(361).map((i) => {
  const x = i * 2
  return `${x} ${round(176 - PEAKS.reduce((sum, [at, height, width]) => sum + height * Math.exp(-(((x - at) / width) ** 2) / 2), 0))}`
}).join('L')}`
function Trace() {
  return (
    <>
      <path d="M0 190H720" strokeWidth="1" />
      <path d={range(37).map((i) => `M${i * 20} 190v${i % 5 ? 5 : 10}`).join('')} strokeWidth="1" />
      <path d={TRACE} pathLength="1" className="art-line art-long" />
      {PEAKS.map(([x, height], i) => <circle key={x} cx={x} cy={166 - height} r="4" className="art-pop art-fill" style={order(i * 6 + 6)} />)}
    </>
  )
}

const drawings = {
  carbon: [Carbon, 440, 220],
  lattice: [Lattice, 340, 350],
  helix: [Helix, 120, 600],
  glass: [Glass, 300, 260],
  tablets: [Tablets, 330, 250],
  trace: [Trace, 720, 206],
}

/**
 * `kind` is a medicine in lib/molecules.js or a drawing above; `at` is the
 * corner of the section it sits in. The section needs `relative isolate
 * overflow-clip`. `dark` is for dark backgrounds; `quiet` is
 * fainter, for corners where text runs over the drawing; `named` writes the medicine
 * and its formula under a molecule.
 */
export default function ScienceArt({ kind, at = 'top-right', dark = false, quiet = false, named = false }) {
  const ref = useRef(null)
  useEffect(() => revealWhenSeen(ref.current), [])
  const molecule = molecules[kind]
  const [Drawing, width, height] = molecule ? [Molecule, ...molecule.size] : drawings[kind]
  return (
    <div ref={ref} aria-hidden="true" data-art={kind} className={`art art-${at} ${dark ? 'art-dark' : ''} ${quiet ? 'art-quiet' : ''}`} style={{ '--art-w': width }}>
      <svg viewBox={`0 0 ${width} ${height}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" preserveAspectRatio={at === 'hero' ? 'xMinYMax' : undefined} focusable="false">
        <Drawing name={kind} />
      </svg>
      {named && molecule && <p className="art-name">{molecule.label} <span>{molecule.formula}</span></p>}
    </div>
  )
}
