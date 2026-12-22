// The moving drawing of each pop-up card design. Drawings are decoration, so
// screen readers skip them. Colours come from the card (`--hi` and the others),
// movement from prompts.css. Without movement they are finished pictures.
import { molecules } from '../../lib/molecules.js'

const range = (count) => Array.from({ length: count }, (_, i) => i)
const round = (n) => Math.round(n * 10) / 10
const turn = (i) => ({ '--i': i })
const hexagon = (x, y, r) => `M${range(6).map((i) => {
  const a = (Math.PI / 3) * i - Math.PI / 2
  return `${round(x + r * Math.cos(a))} ${round(y + r * Math.sin(a))}`
}).join('L')}Z`

/** A two-coloured capsule lying down, with its middle at 0, 0. */
const Capsule = ({ w = 48, h = 22, left = 'var(--hi)', right = 'var(--tint)' }) => (
  <>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={right} />
    <path d={`M0 ${-h / 2}H${-w / 2 + h / 2}A${h / 2} ${h / 2} 0 0 0 ${-w / 2 + h / 2} ${h / 2}H0Z`} fill={left} />
    <path d={`M${-w / 2 + h / 2} ${-h / 4}H${w / 2 - h / 2}`} stroke="#fff" strokeOpacity="0.65" strokeWidth={h / 9} strokeLinecap="round" />
  </>
)

const Tick = ({ x, y, s = 1, ...rest }) => (
  <path d={`M${x - 6 * s} ${y}l${4 * s} ${5 * s}l${8 * s} ${-10 * s}`} pathLength="1" fill="none" strokeLinecap="round" strokeLinejoin="round" className="pa-draw" {...rest} />
)

const BEAT = 'M0 66H78l8 -9l8 9h14l7 10l11 -62l12 76l8 -24h18l10 -14l12 14H244l7 10l11 -62l12 76l8 -24H360'
const pulse = [360, 116, () => (
  <>
    <path d={`${range(18).map((i) => `M${i * 21 + 2} 0V116`).join('')}${range(6).map((i) => `M0 ${i * 21 + 5}H360`).join('')}`} stroke="var(--hi)" strokeOpacity="0.14" />
    <path d={BEAT} fill="none" stroke="var(--hi)" strokeOpacity="0.35" strokeWidth="2" />
    <path d={BEAT} pathLength="1" fill="none" stroke="var(--hi)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="pa-sweep" />
    <path d="M44 28c-6 -11 -22 -5 -18 8c3 8 12 13 18 19c6 -6 15 -11 18 -19c4 -13 -12 -19 -18 -8Z" fill="var(--hi)" className="pa-beat" />
  </>
)]

const Bottle = ({ level, className }) => (
  <>
    <path d="M-7 -52H7V-42Q17 -39 17 -28V-3Q17 0 14 0H-14Q-17 0 -17 -3V-28Q-17 -39 -7 -42Z" fill="#fff" stroke="var(--b)" strokeWidth="2.5" />
    {level && <path d="M-14.5 -27H14.5V-4Q14.5 -2 12.5 -2H-12.5Q-14.5 -2 -14.5 -4Z" fill="var(--c)" className={className} />}
  </>
)
const line = [420, 128, () => (
  <>
    <path d="M0 0H420V16H0Z" fill="var(--a)" />
    <path d={range(12).map((i) => `M${i * 38 + 6} 8h16`).join('')} stroke="var(--hi)" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
    <g className="pa-stream"><path d="M210 40V84" stroke="var(--c)" strokeWidth="5" strokeLinecap="round" /></g>
    <g className="pa-bottles">
      {range(8).map((i) => <g key={i} transform={`translate(${i * 70 - 70} 104)`}><Bottle level={i >= 4} className={i === 4 ? 'pa-fill' : ''} /></g>)}
    </g>
    <g className="pa-nozzle"><path d="M196 14H224V30L215 44H205L196 30Z" fill="var(--b)" /><path d="M202 22h16" stroke="var(--hi)" strokeWidth="3" strokeLinecap="round" /></g>
    <rect y="105" width="420" height="23" fill="var(--a)" />
    {range(11).map((i) => <g key={i} transform={`translate(${i * 42} 117)`}><g className="pa-spin"><circle r="7.5" fill="var(--hi)" /><path d="M-4 0H4M0 -4V4" stroke="var(--a)" strokeWidth="2" /></g></g>)}
  </>
)]

const clipboard = [300, 84, () => (
  <>
    {range(3).map((i) => (
      <g key={i} transform={`translate(0 ${i * 28})`}>
        <rect x="2" y="3" width="20" height="20" rx="4" fill="#fff" stroke="var(--b)" strokeWidth="2" />
        <Tick x={12} y={12} s={0.95} stroke="var(--b)" strokeWidth="3" style={turn(i * 3)} />
        <path d={`M34 13H${[190, 150, 172][i]}`} pathLength="1" stroke="var(--b)" strokeOpacity="0.3" strokeWidth="7" strokeLinecap="round" className="pa-draw" style={turn(i * 3 + 1)} />
      </g>
    ))}
    <g className="pa-pen">
      <path d="M212 62L262 12L276 26L226 76L208 80Z" fill="var(--hi)" stroke="var(--deep)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M212 62L226 76L208 80Z" fill="var(--deep)" />
      <path d="M254 20l14 14" stroke="var(--deep)" strokeWidth="2" />
    </g>
  </>
)]

const calendar = [308, 126, () => (
  <>
    {range(28).map((i) => {
      const [x, y] = [(i % 7) * 44 + 22, Math.floor(i / 7) * 31 + 16]
      return i === 17 ? null : i % 5 === 2
        ? <g key={i} transform={`translate(${x} ${y})`} className="pa-pop" style={turn(i / 3)}><Capsule w={32} h={16} left="var(--b)" right="var(--hi)" /></g>
        : <g key={i} className="pa-pop" style={turn(i / 3)}><circle cx={x} cy={y} r="10" fill="var(--b)" fillOpacity="0.16" /><path d={`M${x - 5} ${y}h10`} stroke="var(--b)" strokeOpacity="0.4" strokeWidth="1.5" /></g>
    })}
    <g transform="translate(154 78)">
      <circle r="15" fill="none" stroke="var(--b)" strokeWidth="2" className="pa-ring" />
      <circle r="15" fill="var(--b)" />
      <Tick x={-0.5} y={0} s={1} stroke="#fff" strokeWidth="3" style={turn(10)} />
    </g>
  </>
)]

const magnifier = [190, 190, () => (
  <>
    <defs><clipPath id="prompt-lens"><circle cx="82" cy="82" r="66" /></clipPath></defs>
    <path d="M132 132L176 176" stroke="var(--a)" strokeWidth="18" strokeLinecap="round" />
    <path d="M140 140L174 174" stroke="var(--hi)" strokeWidth="6" strokeLinecap="round" />
    <circle cx="82" cy="82" r="76" fill="var(--a)" />
    <circle cx="82" cy="82" r="66" fill="#fff" />
    <g clipPath="url(#prompt-lens)">
      <g className="pa-pan">
        {[[20, 40], [146, 30], [18, 128], [150, 134], [208, 86]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="22" fill="var(--c)" fillOpacity="0.2" stroke="var(--c)" strokeWidth="2.5" /><path d={`M${x - 13} ${y}h26`} stroke="var(--c)" strokeWidth="2.5" /></g>)}
        {/* The broken one. */}
        <path d="M80 44A36 36 0 0 0 66 113L78 92L68 80L84 66Z" fill="var(--b)" className="pa-crack-left" />
        <path d="M92 45A36 36 0 0 1 80 115L90 92L79 80L95 66Z" fill="var(--b)" className="pa-crack-right" />
      </g>
      <path d="M34 62Q46 34 74 27" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="7" strokeLinecap="round" />
    </g>
  </>
)]

const blister = [116, 250, () => range(10).map((i) => (
  <g key={i} transform={`translate(${(i % 2) * 58 + 29} ${Math.floor(i / 2) * 50 + 25})`}>
    <rect x="-25" y="-19" width="50" height="38" rx="19" fill="var(--a)" fillOpacity="0.28" />
    <rect x="-25" y="-19" width="50" height="38" rx="19" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.5" />
    <g transform="rotate(-18)"><g className={i === 5 ? 'pa-pill-out' : 'pa-pop'} style={turn(i)}><Capsule w={38} h={18} left={i % 3 ? 'var(--b)' : 'var(--c)'} right="#fff" /></g></g>
    <path d="M-15 -9Q-9 -15 0 -15" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
  </g>
))]

const bubble = [190, 64, () => (
  <>
    {range(3).map((i) => <g key={i} transform={`translate(${i * 46 + 26} 40) rotate(-38)`}><g className="pa-hop" style={turn(i)}><Capsule w={40} h={19} /></g></g>)}
    {[[158, 18, 9], [178, 40, 6], [140, 8, 4]].map(([x, y, r], i) => (
      <path key={i} d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`} fill="var(--hi)" className="pa-twinkle" style={turn(i)} />
    ))}
  </>
)]

const dossier = [330, 118, () => (
  <>
    {[[18, 26, -4], [96, 12, 2], [176, 22, 5]].map(([x, y, lean], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${lean})`}>
        <g className="pa-page" style={turn(i)}>
          <rect width="118" height="130" rx="3" fill="#fff" />
          <path d={i === 1 ? hexagon(32, 34, 17) : 'M12 20h44'} fill="none" stroke="var(--c)" strokeWidth={i === 1 ? 3 : 7} strokeLinecap="round" />
          {i === 1 && <path d="M47 26l16 -9M47 42l16 9" stroke="var(--c)" strokeWidth="3" strokeLinecap="round" />}
          <path d={i === 1 ? 'M74 24h30M74 38h22M14 68h88M14 82h70' : 'M12 38h92M12 52h80M12 66h92M12 80h60'} stroke="var(--c)" strokeOpacity="0.3" strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
    ))}
  </>
)]

const scan = [150, 190, () => (
  <>
    <path d="M8 34V12H30M120 12H142V34M142 156V178H120M30 178H8V156" fill="none" stroke="var(--hi)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="pa-blink" />
    <path d="M30 48L44 34H128L114 48Z" fill="var(--hi)" fillOpacity="0.55" />
    <path d="M114 48L128 34V142L114 156Z" fill="var(--hi)" fillOpacity="0.3" />
    <rect x="30" y="48" width="84" height="108" fill="var(--tint)" />
    <g transform="translate(58 72)"><Capsule w={40} h={17} left="var(--c)" right="#fff" /></g>
    <path d="M40 92h50M40 101h34" stroke="var(--c)" strokeOpacity="0.45" strokeWidth="4" strokeLinecap="round" />
    <path d={[0, 5, 8, 14, 18, 25, 28, 34, 40, 43, 50, 55, 60].map((x) => `M${x + 41} 114V144`).join('')} stroke="var(--deep)" strokeWidth="2.6" />
    <g className="pa-laser"><path d="M14 95H136" stroke="var(--hi)" strokeWidth="3" strokeLinecap="round" /><rect x="14" y="75" width="122" height="20" fill="var(--hi)" fillOpacity="0.18" /></g>
  </>
)]

const HILLS = 'Q50 0 100 40T200 40T300 40T400 40T500 40T600 40T700 40T800 40V130H0Z'
const route = [400, 132, () => (
  <>
    <circle cx="330" cy="34" r="20" fill="var(--hi)" className="pa-pulse" />
    <path d={`M0 40${HILLS}`} fill="var(--hi)" fillOpacity="0.22" className="pa-hills" />
    <g transform="translate(0 28)"><path d={`M0 40${HILLS}`} fill="var(--deep)" fillOpacity="0.4" className="pa-hills pa-near" /></g>
    <rect y="100" width="400" height="32" fill="var(--deep)" />
    <path d="M0 116H440" stroke="var(--hi)" strokeWidth="3" strokeDasharray="22 18" className="pa-road" />
    <g className="pa-truck">
      <rect x="112" y="58" width="84" height="44" rx="3" fill="var(--tint)" />
      <path d="M200 70H222L238 86V102H200Z" fill="var(--hi)" />
      <path d="M206 75H219L229 86H206Z" fill="var(--deep)" />
      <g transform="translate(154 80) rotate(-24)"><Capsule w={42} h={18} left="var(--b)" right="var(--hi)" /></g>
      {[134, 216].map((x) => <g key={x} transform={`translate(${x} 104)`}><g className="pa-spin"><circle r="10" fill="var(--deep)" stroke="var(--tint)" strokeWidth="3.5" /><path d="M-5 0H5M0 -5V5" stroke="var(--tint)" strokeWidth="2" /></g></g>)}
    </g>
  </>
)]

const COLONIES = [[58, 118, 11], [92, 66, 14], [140, 128, 8], [250, 62, 11], [296, 112, 13], [262, 132, 7], [128, 38, 7], [212, 30, 9]]
const petri = [360, 160, () => (
  <>
    <circle cx="180" cy="176" r="166" fill="var(--tint)" fillOpacity="0.14" stroke="var(--hi)" strokeWidth="3" />
    <circle cx="180" cy="176" r="152" fill="var(--hi)" fillOpacity="0.16" />
    {COLONIES.map(([x, y, r], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        <g className="pa-wiggle" style={turn(i)}>
          <circle r={r} fill="var(--hi)" fillOpacity="0.75" />
          <path d={range(8).map((n) => {
            const a = (n * Math.PI) / 4
            return `M${round(Math.cos(a) * r)} ${round(Math.sin(a) * r)}L${round(Math.cos(a) * (r + 5))} ${round(Math.sin(a) * (r + 5))}`
          }).join('')} stroke="var(--hi)" strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>
    ))}
    {/* The clear ring around a disc of medicine. */}
    <circle cx="184" cy="96" r="42" fill="var(--b)" className="pa-clear" />
    <circle cx="184" cy="96" r="42" fill="none" stroke="var(--tint)" strokeWidth="2" strokeDasharray="4 6" className="pa-clear" />
    <circle cx="184" cy="96" r="15" fill="#fff" />
    <path d="M176 96h16M184 88v16" stroke="var(--b)" strokeWidth="4" strokeLinecap="round" />
  </>
)]

const { bonds, atoms, joints, size: [moleculeWidth, moleculeHeight] } = molecules.paracetamol
const molecule = [moleculeWidth, moleculeHeight, () => (
  <g className="pa-float">
    {bonds.map(([x1, y1, x2, y2], i) => <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} pathLength="1" stroke="var(--hi)" strokeWidth="3" strokeLinecap="round" className="pa-draw" style={turn(i / 1.5)} />)}
    {joints.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="11" fill="var(--hi)" fillOpacity="0.2" className="pa-glow" style={turn(i)} /><circle cx={x} cy={y} r="4.5" fill="var(--tint)" /></g>)}
    {atoms.map(([x, y, letters, anchor], i) => <text key={i} x={anchor === 'start' ? x - 6 : anchor === 'end' ? x + 6 : x} y={y + 6} textAnchor={anchor} fill="var(--tint)" className="pa-atom">{letters}</text>)}
  </g>
)]

const thermometer = [104, 320, () => (
  <>
    <g transform="translate(76 32)"><g className="pa-turn"><circle r="13" fill="var(--hi)" /><path d={range(8).map((i) => `M${round(Math.cos(i * 0.785) * 18)} ${round(Math.sin(i * 0.785) * 18)}L${round(Math.cos(i * 0.785) * 25)} ${round(Math.sin(i * 0.785) * 25)}`).join('')} stroke="var(--hi)" strokeWidth="3.5" strokeLinecap="round" /></g></g>
    <path d="M26 74A18 18 0 0 1 62 74V244A32 32 0 1 1 26 244Z" fill="#fff" fillOpacity="0.18" stroke="var(--tint)" strokeWidth="4" />
    <path d="M37 92Q44 85 51 92V256H37Z" fill="var(--hi)" className="pa-mercury" />
    <circle cx="44" cy="270" r="21" fill="var(--hi)" className="pa-pulse" />
    <path d={range(8).map((i) => `M70 ${88 + i * 20}h${i % 2 ? 9 : 16}`).join('')} stroke="var(--tint)" strokeOpacity="0.8" strokeWidth="3" strokeLinecap="round" />
    <path d="M36 258Q37 252 42 250" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
  </>
)]

const CELLS = [[40, 34], [92, 34], [66, 79], [14, 79], [40, 124], [92, 124], [66, 169], [14, 169], [40, 214], [92, 214], [66, 259], [14, 259], [40, 304]]
const DONE = [0, 2, 5, 6, 8, 10]
const hive = [122, 320, () => CELLS.map(([x, y], i) => (
  <g key={i}>
    <path d={hexagon(x, y, 28)} fill="var(--tint)" fillOpacity="0.1" stroke="var(--hi)" strokeOpacity="0.55" strokeWidth="2" />
    {DONE.includes(i) && (
      <>
        <path d={hexagon(x, y, 23)} fill="var(--hi)" className="pa-pop" style={turn(DONE.indexOf(i) * 3)} />
        <Tick x={x - 1} y={y} s={1.25} stroke="var(--deep)" strokeWidth="4" style={turn(DONE.indexOf(i) * 3 + 3)} />
      </>
    )}
  </g>
))]

const heart = [180, 142, () => (
  // Two capsules that lean together.
  <g className="pa-beat">
    <g transform="translate(66 68) rotate(45)">
      <g className="pa-join-left">
        <rect x="-61" y="-32" width="122" height="64" rx="32" fill="var(--hi)" />
        <path d="M-36 -18H-14" stroke="#fff" strokeOpacity="0.8" strokeWidth="7" strokeLinecap="round" />
      </g>
    </g>
    <g transform="translate(114 68) rotate(-45)">
      <g className="pa-join-right">
        <rect x="-61" y="-32" width="122" height="64" rx="32" fill="#fff" />
        <path d="M2 -32H-29A32 32 0 0 0 -29 32H2Z" fill="color-mix(in srgb, var(--hi) 72%, var(--c))" />
        <path d="M18 -18H36" stroke="var(--hi)" strokeWidth="7" strokeLinecap="round" />
      </g>
    </g>
  </g>
)]

const flask = [400, 190, () => (
  <>
    <path d="M0 40Q50 18 100 40T200 40T300 40T400 40T500 40T600 40T700 40T800 40V190H0Z" fill="var(--deep)" fillOpacity="0.35" className="pa-wave pa-slow" />
    <path d="M0 58Q50 38 100 58T200 58T300 58T400 58T500 58T600 58T700 58T800 58V196H-4Z" fill="var(--deep)" fillOpacity="0.55" stroke="var(--hi)" strokeWidth="2.5" className="pa-wave" />
    {[[206, 5], [232, 8], [250, 4], [370, 6], [386, 4]].map(([x, r], i) => <circle key={x} cx={x} cy={150 - i * 8} r={r} fill="none" stroke="var(--hi)" strokeWidth="2.5" className="pa-bubble" style={turn(i)} />)}
    <g transform="translate(300 24)">
      <path d="M-14 0V46L-48 118Q-54 134 -38 134H38Q54 134 48 118L14 46V0" fill="var(--deep)" fillOpacity="0.55" stroke="var(--tint)" strokeWidth="5" strokeLinejoin="round" />
      <path d="M-32 90H32L44 118Q48 129 37 129H-37Q-48 129 -44 118Z" fill="var(--hi)" className="pa-level" />
      <path d="M-22 0H22" stroke="var(--tint)" strokeWidth="7" strokeLinecap="round" />
      {[[-12, 6], [10, 8], [0, 4]].map(([x, r], i) => <circle key={x} cx={x} cy="112" r={r} fill="var(--tint)" className="pa-bubble" style={turn(i * 1.5)} />)}
    </g>
  </>
)]

const bottle = [280, 66, () => [[34, 40, -20], [84, 46, 14], [138, 38, -8], [192, 46, 24], [244, 40, -16]].map(([x, y, lean], i) => (
  <g key={x} transform={`translate(${x} ${y}) rotate(${lean})`}><g className="pa-drop" style={turn(i)}>{i % 2 ? <><circle r="17" fill="var(--tint)" /><path d="M-10 0h20" stroke="var(--b)" strokeWidth="3" strokeLinecap="round" /></> : <Capsule w={50} h={23} right="#fff" />}</g></g>
))]

const press = [140, 290, () => (
  <>
    <rect x="16" width="10" height="290" fill="var(--tint)" fillOpacity="0.35" /><rect x="114" width="10" height="290" fill="var(--tint)" fillOpacity="0.35" />
    <rect x="6" y="22" width="128" height="22" rx="4" fill="var(--tint)" fillOpacity="0.6" />
    <g className="pa-punch">
      <rect x="58" y="-46" width="24" height="124" fill="var(--tint)" />
      <path d="M44 74H96V104Q70 114 44 104Z" fill="var(--hi)" />
    </g>
    <path d="M28 150H46V178H94V150H112V206H28Z" fill="var(--tint)" />
    <path d="M48 176Q50 156 70 156T92 176Z" fill="var(--hi)" fillOpacity="0.65" className="pa-powder" />
    <g className="pa-tablet"><ellipse cx="70" cy="166" rx="22" ry="9" fill="#fff" /><path d="M56 166h28" stroke="var(--c)" strokeWidth="2.5" strokeLinecap="round" /></g>
    {[[46, 268], [92, 270], [68, 254], [70, 278]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx="21" ry="9" fill="#fff" stroke="var(--c)" strokeWidth="2" /><path d={`M${x - 11} ${y}h22`} stroke="var(--c)" strokeWidth="2" strokeLinecap="round" /></g>)}
  </>
)]

const RUNGS = 17
const helix = [96, 356, () => range(RUNGS).map((i) => {
  const across = Math.cos((i / RUNGS) * Math.PI * 3)
  return (
    <g key={i} transform={`translate(48 ${i * 21 + 10})`}>
      <g className="pa-rung" style={{ '--i': i, transform: `scaleX(${round(across)})` }}><path d="M-34 0H34" stroke="var(--tint)" strokeOpacity="0.45" strokeWidth="3" /></g>
      <circle r="7" fill="var(--hi)" className="pa-strand" style={{ '--i': i, transform: `translateX(${round(across * -34)}px)` }} />
      <circle r="7" fill="var(--tint)" className="pa-strand pa-other" style={{ '--i': i, transform: `translateX(${round(across * 34)}px)` }} />
    </g>
  )
})]

const parcel = [150, 140, () => (
  <>
    <g className="pa-lift-out"><g transform="translate(75 40) rotate(-28)"><Capsule w={62} h={28} left="var(--b)" right="var(--hi)" /></g></g>
    <path d="M20 62L75 82V136L20 114Z" fill="var(--b)" /><path d="M130 62L75 82V136L130 114Z" fill="var(--c)" />
    <path d="M20 62L75 82L58 98L4 76Z" fill="var(--c)" className="pa-flap-left" /><path d="M130 62L75 82L92 98L146 76Z" fill="var(--b)" className="pa-flap-right" />
    <path d="M92 108l24 -10M92 118l16 -6" stroke="var(--hi)" strokeWidth="4" strokeLinecap="round" />
  </>
)]

const DRAWINGS = {
  pulse, line, clipboard, calendar, magnifier, blister, bubble, dossier, scan, route,
  petri, molecule, thermometer, hive, heart, flask, bottle, press, helix, parcel,
}

export default function PromptArt({ design }) {
  const [width, height, Drawing] = DRAWINGS[design]
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="prompt-art" aria-hidden="true" focusable="false" fill="none">
      <Drawing />
    </svg>
  )
}
