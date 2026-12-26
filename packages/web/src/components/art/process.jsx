// The steps a medicine goes through at the plant, as moving line drawings: mixing, drying, filling,
// dissolution testing, records, packing, and the way through the rooms. Tablet press, blister and
// laboratory curves are in drawings.jsx; movement is in styles/science.css.
import { Label, Line, order, range, round } from './parts.jsx'

/** A rapid mixer granulator: the blades below turn, the chopper at the side cuts the mass. */
export function Granulator() {
  return (
    <>
      <path d="M62 116Q110 96 158 112T258 104V176Q258 196 238 196H82Q62 196 62 176Z" className="art-pop art-tint" />
      <Line d="M62 66V176Q62 196 82 196H238Q258 196 258 176V66" />
      <Line d="M50 66H270" i={3} />
      <Line d="M92 66Q100 34 160 34T228 66M146 34V16H174V34" i={5} />
      <Line d="M160 196V224M126 224H194M96 224V240M224 224V240M84 240H236" i={8} />
      {/* The impeller, seen from the side: it narrows and widens as it turns. */}
      <g className="art-pop" style={order(10)}>
        <g className="art-impeller" style={{ transformOrigin: '160px 180px' }}><path d="M160 180Q120 184 78 168M160 180Q200 184 242 168" strokeWidth="4" /></g>
        <path d="M152 186V170H168V186Z" className="art-solid" />
      </g>
      <Line d="M258 128H284M284 112H312V144H284Z" i={9} />
      <g className="art-pop" style={order(12)}>
        <g className="art-roll art-fast"><path d="M244 112V144M230 120L258 136M230 136L258 120" /></g>
      </g>
      {range(16).map((i) => {
        const x = 84 + ((i * 47) % 152)
        return <circle key={i} cx={x} cy={126 + ((i * 29) % 44)} r={2.5 + (i % 3)} className="art-tumble" style={{ '--at': i / 16, '--dx': `${round((160 - x) * 0.5)}px` }} />
      })}
    </>
  )
}

/** A fluid bed dryer: warm air from below keeps the granules floating. */
export function Dryer() {
  return (
    <>
      <Line d="M66 24H174V104L196 124L172 206H68L44 124L66 104Z" />
      <Line d="M106 24V8H134V24" i={3} />
      <Line d="M66 60H174" i={5} strokeWidth="1.25" />
      {range(4).map((i) => <Line key={i} i={6 + i} d={`M${80 + i * 27} 60V${92}`} strokeWidth="1.25" />)}
      <path d="M69 206H171" strokeWidth="4" strokeDasharray="3 6" className="art-pop" style={order(8)} />
      <Line d="M76 214V236H164V214" i={8} />
      {range(5).map((i) => <path key={i} d={`M${88 + i * 16} 232v-14m-4 5l4 -5l4 5`} strokeWidth="1.25" className="art-air" style={{ '--at': i / 5 }} />)}
      {range(26).map((i) => <circle key={i} cx={80 + ((i * 37) % 82)} cy={150 + ((i * 23) % 48)} r={2 + (i % 3) * 0.8} className="art-float art-fill" style={{ '--at': round((i * 7) % 26 / 26 * 100) / 100, '--dy': `${-24 - ((i * 13) % 30)}px`, '--dx': `${((i * 11) % 18) - 9}px` }} />)}
    </>
  )
}

// Bottles move on by one place, stop to be filled and capped, and move on again.
const PLACE = 72
const BOTTLE = 'M-9 0V-9H9V0M-9 0Q-9 8 -18 13Q-21 15 -21 20V70Q-21 75 -16 75H16Q21 75 21 70V20Q21 15 18 13Q9 8 9 0'
const LIQUID = 'M-19 26H19V69Q19 73 15 73H-15Q-19 73 -19 69Z'
export function Filling() {
  return (
    <>
      <Line d="M0 158H720M0 178H720" strokeWidth="1.25" />
      {range(18).map((i) => <circle key={i} cx={20 + i * 40} cy="168" r="6" strokeWidth="1.25" className="art-pop" style={order(i)} />)}
      {/* Tank, nozzle and the capping head */}
      <Line d="M196 10H308V34L268 46V58H236V46L196 34Z" />
      <path d="M252 58V78" strokeWidth="5" className="art-pop" />
      <path d="M252 80V126" strokeWidth="3.5" className="art-pour" />
      <Line d="M448 10H488V42H448Z" i={4} />
      <g className="art-pop" style={order(6)}><path d="M468 42V60M455 60H481V70H455Z" className="art-cap art-solid" /></g>
      <Line d="M594 10H630V46H594ZM602 22H622M602 30H616" i={8} strokeWidth="1.25" />
      <g className="art-advance" style={{ '--dx': `${PLACE}px` }}>
        {range(11).map((i) => {
          const at = i - 1
          const x = 36 + at * PLACE
          return (
            <g key={i} transform={`translate(${x} 82)`}>
              {at === 2 && <path d={LIQUID} className="art-fillup art-tint" />}
              {at > 2 && <path d={LIQUID} className="art-tint" />}
              <path d={BOTTLE} className="art-body" />
              {at >= 5 && <path d="M-11 -14H11V-3H-11Z" className={`art-ball ${at === 5 ? 'art-appear' : ''}`} />}
              {at >= 7 && <path className={at === 7 ? 'art-appear' : ''} d="M-21 34H21V58H-21M-12 43H12M-12 50H6" strokeWidth="1.25" />}
            </g>
          )
        })}
      </g>
    </>
  )
}

/** Dissolution testing: a paddle turns over the tablet while the medicine goes into solution. */
export function Paddle() {
  return (
    <>
      {[70, 210, 350].map((x, n) => (
        <g key={x}>
          <path d={`M${x - 44} 92V160A44 44 0 0 0 ${x + 44} 160V92Z`} className="art-pop art-tint" style={order(n * 3)} />
          <Line d={`M${x - 44} 56V160A44 44 0 0 0 ${x + 44} 160V56`} i={n * 3} />
          <Line d={`M${x - 52} 56H${x + 52}M${x - 44} 92H${x + 44}`} i={n * 3 + 2} strokeWidth="1.25" />
          <Line d={`M${x} 14V146`} i={n * 3 + 3} />
          <g className="art-pop" style={order(n * 3 + 6)}>
            <path d={`M${x - 25} 146H${x + 25}L${x + 17} 164H${x - 17}Z`} className="art-impeller art-ball" style={{ '--at': n / 3, transformOrigin: `${x}px 150px` }} />
          </g>
          <rect x={x - 11} y="186" width="22" height="9" rx="4" className="art-dissolve art-ball" />
          {range(7).map((i) => <circle key={i} cx={x - 9 + i * 3} cy="184" r="2.2" className="art-rise-away art-fill" style={{ '--at': round(((i * 3 + n * 2) % 7) / 7 * 100) / 100, '--dx': `${(i - 3) * 9}px`, '--dy': `${-34 - (i % 3) * 22}px` }} />)}
        </g>
      ))}
      <Line d="M10 14H410" strokeWidth="4" />
    </>
  )
}

/** A batch record: line after line is written and signed off. */
export function Record() {
  return (
    <>
      <Line d="M58 34V18H236V210H214" i={6} strokeWidth="1.25" />
      <path d="M34 34H214V226H34Z" className="art-solid art-pop" />
      <Line d="M34 34H214V226H34Z" />
      <Line d="M52 56H128" i={3} strokeWidth="4" />
      {range(6).map((i) => {
        const y = 86 + i * 23
        return (
          <g key={i}>
            <path d={`M52 ${y}H${[150, 132, 158, 140, 154, 126][i]}`} pathLength="1" className="art-write" style={{ '--at': i / 6 }} />
            <path d={`M182 ${y - 8}h15v15h-15Z`} strokeWidth="1.25" className="art-pop" style={order(i * 2)} />
            <path d={`M185 ${y}l4 4l7 -9`} pathLength="1" className="art-write art-tick" style={{ '--at': i / 6 }} />
          </g>
        )
      })}
    </>
  )
}

/** Cartons come off the line and are stacked for dispatch. */
export function Cartons() {
  const box = (x, y, key, className, style) => (
    <g key={key} className={className} style={style}>
      <path d={`M${x} ${y}h52v38h-52Z`} className="art-body art-ball" />
      <path d={`M${x + 21} ${y}v11h10v-11M${x + 9} ${y + 28}h14`} strokeWidth="1.25" />
    </g>
  )
  return (
    <>
      <Line d="M0 158H410M0 176H410" strokeWidth="1.25" />
      {range(10).map((i) => <circle key={i} cx={20 + i * 40} cy="167" r="5.5" strokeWidth="1.25" className="art-pop" style={order(i)} />)}
      <g style={{ clipPath: 'polygon(-120px 0, 414px 0, 414px 230px, -120px 230px)', transformBox: 'view-box' }}>
        <g className="art-convey" style={{ '--dx': '104px' }}>{range(5).map((i) => box(-90 + i * 104, 119, i))}</g>
      </g>
      {/* The wall between the packing room and the warehouse, with its hatch */}
      <Line d="M414 20V106M428 20V106M410 106H432M414 176V224M428 176V224" i={4} />
      <Line d="M470 214H650M482 214V224M560 214V224M638 214V224M470 224H650" />
      {range(9).map((i) => box(480 + (i % 3) * 54, 175 - Math.floor(i / 3) * 40, `s${i}`, 'art-stack', { '--at': round(i / 9 * 100) / 100 }))}
    </>
  )
}

/** The way through the plant: a batch goes from room to room along one corridor. */
const ROOMS = [['Granulate', 'top'], ['Dry', 'bottom'], ['Compress', 'top'], ['Fill', 'bottom'], ['Test', 'top'], ['Pack', 'bottom'], ['Store', 'top']]
export function Plan() {
  const width = 107.4
  return (
    <>
      <Line d="M4 8H756V192H4ZM4 84H756M4 116H756" strokeWidth="1.25" />
      {ROOMS.map(([name, side], i) => {
        const x = round(4 + i * width)
        const top = side === 'top'
        return (
          <g key={name}>
            <path d={`M${x} ${top ? 8 : 116}h${width}v76h-${width}Z`} className="art-room art-tint" style={{ '--at': round(((i + 0.5) / 7) * 100) / 100 }} />
            <Line d={`M${x} ${top ? 8 : 116}v76M${x + width} ${top ? 8 : 116}v76`} i={i * 2} />
            {/* The door, standing open */}
            <Line d={`M${x + width / 2 - 12} ${top ? 84 : 116}l0 ${top ? 22 : -22}`} i={i * 2 + 4} />
            <Label x={x + width / 2} y={top ? 52 : 160} large>{name}</Label>
          </g>
        )
      })}
      <g className="art-pop"><g className="art-batch"><rect x="8" y="91" width="22" height="18" rx="9" className="art-fill" /></g></g>
    </>
  )
}

/** A week of open times; one is chosen. */
export function Schedule() {
  return (
    <>
      <Line d="M10 16H290V206H10ZM10 50H290" />
      <Line d="M60 6V26M240 6V26" i={3} />
      {range(5).map((d) => <Label key={d} x={42 + d * 54} y={39}>{'MTWTF'[d]}</Label>)}
      {range(20).map((i) => (
        <rect
          key={i} x={24 + (i % 5) * 54} y={62 + Math.floor(i / 5) * 35} width="36" height="24" strokeWidth="1.25"
          className={`${[3, 6, 10, 14, 17].includes(i) ? 'art-slot art-ball' : 'art-pop'}`}
          style={{ '--i': i, '--at': [3, 6, 10, 14, 17].indexOf(i) / 5 }}
        />
      ))}
    </>
  )
}
