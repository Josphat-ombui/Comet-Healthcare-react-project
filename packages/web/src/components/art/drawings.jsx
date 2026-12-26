// Line drawings from the laboratory and the plant. Each one shows something real: the molecules in
// Comet's own medicines, carbon bonding, DNA, glassware, a rotary tablet press, and the curves that
// analysts read. They show how such curves look, not results of a product.
// Movement is in styles/science.css: `art-line` draws itself once, `art-pop` appears, and the rest
// (`art-read`, `art-glow`, `art-turn-helix` and so on) keeps going slowly while it is on the screen.
import { molecules } from '../../lib/molecules.js'
import { closed, corners, Curve, join, Label, Line, Mark, order, progress, range, round } from './parts.jsx'

/** The active ingredient, atom by atom; a light passes through its bonds. */
export function Molecule({ name }) {
  const { bonds, atoms, joints, size } = molecules[name]
  return (
    <>
      {bonds.map(([x1, y1, x2, y2], i) => <Line key={i} i={i} d={`M${x1} ${y1}L${x2} ${y2}`} />)}
      {bonds.map(([x1, y1, x2, y2], i) => <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} className="art-glow" style={{ '--at': round(((x1 + x2) / 2 / size[0]) * 100) / 100 }} />)}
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

// Hexane as balls and sticks: every carbon holds four bonds, and its hydrogens swing a little.
const CHAIN = range(6).map((i) => [70 + i * 58, i % 2 ? 92 : 128])
const HYDROGENS = CHAIN.map(([x, y], i) => {
  const out = i % 2 ? -1 : 1
  const side = [[x - 17, y + out * 42], [x + 17, y + out * 42]]
  if (i === 0) side.push([x - 44, y - 14])
  if (i === CHAIN.length - 1) side.push([x + 44, y + 14])
  return side
})
export function Carbon() {
  return (
    <>
      {CHAIN.map(([x, y], i) => (
        <g key={i} className="art-swing" style={{ transformOrigin: `${x}px ${y}px`, '--i': i }}>
          {HYDROGENS[i].map(([hx, hy], n) => (
            <g key={n}>
              <Line i={i + n} d={`M${x} ${y}L${hx} ${hy}`} />
              <circle cx={hx} cy={hy} r="8" className="art-pop art-ball" style={order(i * 2 + n + 4)} />
            </g>
          ))}
        </g>
      ))}
      {CHAIN.slice(1).map((p, i) => <Line key={i} i={i * 2} d={`M${CHAIN[i].join(' ')}L${p.join(' ')}`} strokeWidth="5" />)}
      {CHAIN.map(([x, y], i) => (
        <g key={i} className="art-pop" style={order(i * 2)}>
          <circle cx={x} cy={y} r="16" className="art-ball" />
          <text x={x} y={y + 5} textAnchor="middle" className="art-atom art-small">C</text>
        </g>
      ))}
    </>
  )
}

// A sheet of carbon rings that thins out to the left. A light wanders over it.
const CELLS = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 1], [1, 2], [1, 3], [1, 4], [2, 2], [2, 3], [2, 4], [3, 3], [3, 4]]
  .map(([row, col]) => [col * 69.3 + (row % 2) * 34.6 - 30, row * 60 + 45])
export function Lattice() {
  return (
    <>
      {CELLS.map(([x, y], i) => <Line key={i} i={i * 2} d={closed(corners(x, y, 40))} />)}
      {CELLS.map(([x, y], i) => <path key={i} d={closed(corners(x, y, 31))} className="art-ring art-tint" style={{ '--at': round(((i * 5) % 13) / 13 * 100) / 100 }} />)}
      {CELLS.flatMap(([x, y], i) => corners(x, y, 40).slice(0, 2).map(([cx, cy], n) => (
        <circle key={`${i}-${n}`} cx={round(cx)} cy={round(cy)} r="3.5" className="art-pop art-fill" style={order(i * 2)} />
      )))}
    </>
  )
}

// A helix that slides by exactly one turn looks as if it turns on the spot.
const TURN = 240
const strand = (shift) => join(range(179).map((i) => [i * 6 - 30, 60 + 44 * Math.sin((i / 20) * Math.PI + shift)]))
const RUNGS = range(70).map((i) => i * 15 + 7).map((x) => [x - 30, 44 * Math.sin((x / 120) * Math.PI)]).filter(([, y]) => Math.abs(y) > 12)
export function Helix() {
  return (
    <g className="art-turn-helix" style={{ '--turn': `${-TURN}px` }}>
      {RUNGS.map(([x, y], i) => (
        <g key={i} className="art-pop" style={order(i % 24)}>
          <path d={`M${x} ${round(60 - y)}V${round(60 + y)}`} strokeWidth="1.5" />
          <circle cx={x} cy={round(60 - y)} r="3.5" className="art-fill" />
          <circle cx={x} cy={round(60 + y)} r="3.5" className="art-fill" />
        </g>
      ))}
      <Line d={strand(0)} className="art-long" />
      <Line d={strand(Math.PI)} className="art-long" />
    </g>
  )
}

const BUBBLES = [[104, 208, 6], [128, 200, 4], [88, 204, 4], [118, 190, 5], [108, 215, 3.5], [250, 208, 4], [256, 196, 5], [248, 214, 3.5]]
/** A flask and a test tube with something going on in them. */
export function Glass() {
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
      {BUBBLES.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} className="art-bubble" style={{ '--at': round(((i * 3) % 8) / 8 * 100) / 100 }} />)}
    </>
  )
}

const PILLS = [[70, 74, -32, 'capsule'], [186, 52, 0, 'tablet'], [270, 120, 28, 'capsule'], [122, 168, 0, 'tablet'], [226, 200, -18, 'capsule'], [52, 214, 0, 'small']]
export function Tablets() {
  return PILLS.map(([x, y, turn, shape], i) => (
    <g key={i} transform={`translate(${x} ${y}) rotate(${turn})`}>
      <g className="art-pop" style={order(i * 5)}>
        <g className="art-rock" style={order(i)}>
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
    </g>
  ))
}

/** Lower axis with a longer mark at every fifth step. */
const Ruler = ({ y, width, step = 20, from = 0 }) => (
  <>
    <Line d={`M${from} ${y}H${width}`} strokeWidth="1.25" />
    <path d={range(Math.floor((width - from) / step) + 1).map((i) => `M${from + i * step} ${y}v${i % 5 ? 5 : 10}`).join('')} strokeWidth="1.25" className="art-pop" />
  </>
)

// A chromatogram: the detector's answer as a separated sample passes it.
const PEAKS = [[110, 40, 9], [210, 118, 11], [285, 62, 9], [420, 150, 13], [520, 34, 10], [610, 84, 12]]
const TRACE = range(361).map((i) => {
  const x = i * 2
  return [x, 176 - PEAKS.reduce((sum, [at, height, width]) => sum + height * Math.exp(-(((x - at) / width) ** 2) / 2), 0)]
})
const TRACE_AT = progress(TRACE)
export function Trace() {
  return (
    <>
      <Ruler y={190} width={720} />
      <Curve points={TRACE} />
      {PEAKS.map(([x, height], i) => <Mark key={x} x={x} y={166 - height} at={TRACE_AT[Math.round(x / 2)]} r={4} i={i * 6 + 6} />)}
    </>
  )
}

// A dissolution profile: how much of a tablet has dissolved after so many minutes. It follows
// first-order release and passes the line Q well before 45 minutes.
const RELEASE = (minutes) => 100 * (1 - Math.exp(-0.085 * Math.max(0, minutes - 1.5)))
const inDissolution = (minutes, percent) => [44 + minutes * 7.4, 190 - percent * 1.6]
const RELEASED = range(121).map((i) => inDissolution(i / 2, RELEASE(i / 2)))
const RELEASED_AT = progress(RELEASED)
export function Dissolution() {
  return (
    <>
      <Line d="M44 14V190H500" strokeWidth="1.25" />
      <path d={`${range(6).map((i) => `M44 ${190 - i * 32}h-7`).join('')}${range(7).map((i) => `M${44 + i * 74} 190v7`).join('')}`} strokeWidth="1.25" className="art-pop" />
      <path d="M44 62H488" strokeWidth="1.25" strokeDasharray="5 6" className="art-pop" style={order(10)} />
      <Label x={498} y={67} anchor="start">Q</Label>
      {[0, 50, 100].map((n) => <Label key={n} x={31} y={195 - n * 1.6} anchor="end">{n}</Label>)}
      {[0, 20, 40, 60].map((n) => <Label key={n} x={44 + n * 7.4} y={215}>{n}</Label>)}
      <Label x={500} y={215} anchor="start">min</Label>
      <Curve points={RELEASED} />
      {[5, 10, 15, 20, 30, 45, 60].map((minutes, i) => {
        const [x, y] = inDissolution(minutes, RELEASE(minutes))
        const spread = 9 - i
        return (
          <g key={minutes}>
            <path d={`M${round(x)} ${round(y - spread)}v${spread * 2}m-4 0h8m-8 ${-spread * 2}h8`} strokeWidth="1.25" className="art-pop" style={order(i * 4 + 6)} />
            <Mark x={x} y={y} at={RELEASED_AT[minutes * 2]} i={i * 4 + 6} />
          </g>
        )
      })}
    </>
  )
}

// A stability study: content over the months at which samples are taken (every 3 months in the first
// year, every 6 in the second, then once a year), between the limits of 95 and 105 percent.
const inStability = (months, percent) => [52 + months * 17.6, 105 - (percent - 100) * 13]
const CONTENT = [[0, 100.4], [3, 100.1], [6, 100.3], [9, 99.6], [12, 99.8], [18, 99.1], [24, 99], [36, 98.2]]
const FIT = [inStability(0, 100.35), inStability(36, 98.2)]
const BAND = (sign) => range(37).map((m) => inStability(m, 100.35 - 0.0597 * m + sign * (0.5 + 0.0011 * (m - 12) ** 2)))
export function Stability() {
  return (
    <>
      <path d={closed([...BAND(1), ...BAND(-1).reverse()])} className="art-pop art-tint" />
      <Line d="M52 14V196H700" strokeWidth="1.25" />
      <path d={`${[95, 100, 105].map((p) => `M52 ${inStability(0, p)[1]}h-7`).join('')}${CONTENT.map(([m]) => `M${round(inStability(m, 0)[0])} 196v7`).join('')}`} strokeWidth="1.25" className="art-pop" />
      {[95, 105].map((p) => <path key={p} d={`M52 ${inStability(0, p)[1]}H692`} strokeWidth="1.25" strokeDasharray="5 6" className="art-pop" style={order(8)} />)}
      {[95, 100, 105].map((p) => <Label key={p} x={40} y={inStability(0, p)[1] + 5} anchor="end">{p}</Label>)}
      {CONTENT.map(([m]) => <Label key={m} x={round(inStability(m, 0)[0])} y={221}>{m}</Label>)}
      <Curve points={FIT} />
      {CONTENT.map(([m, percent], i) => {
        const [x, y] = inStability(m, percent)
        return <Mark key={m} x={x} y={y} at={m / 36} i={i * 4 + 6} />
      })}
    </>
  )
}

// A control chart: each batch as a point between its limits, three standard deviations from the mean.
const RUN = [0.4, -0.7, 0.2, 1.1, -0.3, -1.2, 0.6, 0.1, -0.5, 1.4, 0.3, -0.9, 0.5, -0.2, 0.9, -1, 0.2, 0.7, -0.4, 0.1]
  .map((sigma, i) => [40 + i * 34, 100 - sigma * 27])
const RUN_AT = progress(RUN)
export function Control() {
  return (
    <>
      <Line d="M16 100H704" strokeWidth="1.25" />
      {[19, 181].map((y, i) => <path key={y} d={`M16 ${y}H704`} strokeWidth="1.25" strokeDasharray="5 6" className="art-pop" style={order(i * 4 + 4)} />)}
      <Label x={712} y={24} anchor="start">+3σ</Label>
      <Label x={712} y={105} anchor="start">x̄</Label>
      <Label x={712} y={186} anchor="start">−3σ</Label>
      <Curve points={RUN} />
      {RUN.map(([x, y], i) => <Mark key={x} x={x} y={y} at={RUN_AT[i]} i={i * 2 + 4} />)}
    </>
  )
}

// Titration of a weak acid such as ibuprofen (pKa 4.9) with a strong base: a level stretch around the
// pKa, then the jump at the equivalence point, above pH 7.
const EQUIVALENCE = 25
const PH = (ml) => {
  if (ml <= 0.4) return 3 + ml * 0.55
  if (ml < EQUIVALENCE - 0.02) return Math.min(4.9 + Math.log10(ml / (EQUIVALENCE - ml)), 8.7)
  if (ml < EQUIVALENCE + 0.02) return 8.8
  return Math.max(14 + Math.log10((0.1 * (ml - EQUIVALENCE)) / (25 + ml)), 8.9)
}
const inTitration = (ml, ph) => [44 + ml * 7.6, 196 - ph * 13]
const TITRATION = [...range(125).map((i) => i / 5), 24.9, 24.97, 25, 25.03, 25.1, ...range(73).map((i) => 25.2 + i / 5)].map((ml) => inTitration(ml, PH(ml)))
const EQUIVALENT = TITRATION.findIndex(([x]) => x >= inTitration(EQUIVALENCE, 0)[0] - 0.01)
const TITRATION_AT = progress(TITRATION)
export function Titration() {
  const [x, y] = TITRATION[EQUIVALENT]
  return (
    <>
      <Line d="M44 10V196H356" strokeWidth="1.25" />
      <path d={`${range(8).map((i) => `M44 ${196 - i * 26}h-7`).join('')}${range(5).map((i) => `M${44 + i * 76} 196v7`).join('')}`} strokeWidth="1.25" className="art-pop" />
      {[0, 7, 14].map((ph) => <Label key={ph} x={31} y={201 - ph * 13} anchor="end">{ph}</Label>)}
      {[0, 20, 40].map((ml) => <Label key={ml} x={44 + ml * 7.6} y={221}>{ml}</Label>)}
      <Label x={58} y={20} anchor="start">pH</Label>
      <Label x={366} y={201} anchor="start">ml</Label>
      <path d={`M${x} ${round(y)}V196`} strokeWidth="1.25" strokeDasharray="5 6" className="art-pop" style={order(12)} />
      <Curve points={TITRATION} />
      <Mark x={x} y={y} at={TITRATION_AT[EQUIVALENT]} r={5.5} i={12} />
    </>
  )
}

// A rotary tablet press, rolled out flat. Punches ride along their tracks: down between the rollers
// to press, up again to push the tablet out. Every punch moves to the place of the next one.
const PITCH = 56
const PLACES = range(15).map((i) => i * PITCH - 28)
const near = (x, middle, width) => Math.exp(-(((x - middle) / width) ** 2))
const upperTip = (x) => 58 + 52 * near(x, 430, 105) + 14 * near(x, 250, 60)
const lowerTip = (x) => 150 - 28 * near(x, 430, 90) - 38 * (1 / (1 + Math.exp(-(x - 590) / 16))) * (1 / (1 + Math.exp((x - 706) / 12)))
const track = (tip, off) => join(range(101).map((i) => [i * 7.2, tip(i * 7.2) + off]))
export function Press() {
  return (
    <>
      {/* The table with its dies */}
      <Line d="M0 100H720" strokeWidth="1.25" />
      <Line d="M0 152H720" strokeWidth="1.25" />
      <Line d={track(upperTip, -46)} className="art-long" strokeWidth="1.25" />
      <Line d={track(lowerTip, 52)} className="art-long" strokeWidth="1.25" />
      {PLACES.slice(0, -1).map((x, i) => {
        const up = upperTip(x)
        const low = lowerTip(x)
        const next = x + PITCH
        const pressed = x > 440
        return (
          <g key={x} className="art-pop" style={order(i * 2)}>
            <path d={`M${x - 13} 101V151M${x + 13} 101V151`} strokeWidth="1.25" className="art-step" style={{ '--dx': `${PITCH}px`, '--dy': '0px' }} />
            <g className="art-step" style={{ '--dx': `${PITCH}px`, '--dy': `${round(upperTip(next) - up)}px` }}>
              <path d={`M${x - 16} ${round(up - 46)}h32v9h-22v0M${x - 11} ${round(up - 37)}V${round(up)}H${x + 11}V${round(up - 37)}`} className="art-solid" />
            </g>
            <g className="art-step" style={{ '--dx': `${PITCH}px`, '--dy': `${round(lowerTip(next) - low)}px` }}>
              <path d={`M${x - 11} ${round(low + 43)}V${round(low)}H${x + 11}V${round(low + 43)}M${x - 16} ${round(low + 52)}h32v-9h-32Z`} className="art-solid" />
              {/* Powder fills the die up to the table; past the rollers it is a tablet. */}
              {x < 706 && x > 60 && (pressed
                ? <rect x={x - 11} y={round(low - 11)} width="22" height="10" rx="4" className="art-ball" />
                : <path d={`M${x - 11} ${round(low)}V102H${x + 11}V${round(low)}Z`} className="art-tint" />)}
            </g>
          </g>
        )
      })}
      {/* The two rollers that press */}
      {[[430, 30], [430, 208]].map(([x, y], i) => (
        <g key={y} transform={`translate(${x} ${y})`}>
          <g className="art-pop" style={order(10 + i * 3)}>
            <g className={`art-roll ${i ? 'art-roll-back' : ''}`}>
              <circle r="30" className="art-solid" />
              <circle r="7" />
              <path d="M0 -23V-13M0 23V13M-23 0H-13M23 0H13" />
            </g>
          </g>
        </g>
      ))}
    </>
  )
}

/** A strip of ten: the tablets take their places one after another. */
export function Blister() {
  return (
    <>
      <Line d="M22 10H338A12 12 0 0 1 350 22V138A12 12 0 0 1 338 150H22A12 12 0 0 1 10 138V22A12 12 0 0 1 22 10Z" />
      <path d="M10 80H350" strokeWidth="1.25" strokeDasharray="3 6" className="art-pop" style={order(8)} />
      {range(10).map((i) => {
        const x = 46 + (i % 5) * 67
        const y = i < 5 ? 45 : 115
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="25" className="art-pop" style={order(i * 2)} />
            <g className="art-place" style={{ '--at': i / 10 }}>
              <circle cx={x} cy={y} r="17" className="art-ball" />
              <path d={`M${x - 11} ${y}h22`} />
            </g>
          </g>
        )
      })}
    </>
  )
}
