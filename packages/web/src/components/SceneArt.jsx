// Small illustrated scenes from the plant, the laboratory and the pharmacy,
// drawn for Comet. They are decoration: hidden from screen readers and from the
// mouse. Every colour is a token of the chosen colour profile (styles/scenes.css),
// so a new profile recolours them. They build themselves once, then only follow
// the visitor's own scrolling. Never draw a certificate, seal or badge here.
import { useEffect, useRef } from 'react'
import { revealWhenSeen } from '../lib/reveal.js'

const range = (count) => Array.from({ length: count }, (_, i) => i)
const at = (x, y, turn = 0, size = 1) => `translate(${x} ${y}) rotate(${turn}) scale(${size})`
/** Pops into place on its turn, `i`. */
const Pop = ({ i = 0, className = '', children, ...rest }) => (
  <g {...rest}><g className={`scene-pop ${className}`} style={{ '--i': i }}>{children}</g></g>
)
/** A line that draws itself. */
const Stroke = ({ i = 0, className = 's-line', ...rest }) => (
  <path pathLength="1" fill="none" strokeLinecap="round" strokeLinejoin="round" className={`scene-stroke ${className}`} style={{ '--i': i }} {...rest} />
)

// ---------- Things that appear in several scenes. Each has its middle or its foot at 0, 0. ----------

const Capsule = ({ left = 's-main', right = 's-white' }) => (
  <>
    <rect x="-26" y="-11" width="52" height="22" rx="11" className={right} />
    <path d="M0 -11H-15A11 11 0 0 0 -15 11H0Z" className={left} />
    <rect x="-26" y="-11" width="52" height="22" rx="11" fill="none" strokeWidth="2" className="s-edge" />
    <path d="M-14 -5.5H12" strokeWidth="2.5" strokeLinecap="round" stroke="#fff" strokeOpacity="0.6" />
  </>
)
const Tablet = ({ className = 's-white', r = 13 }) => (
  <>
    <circle r={r} className={className} />
    <circle r={r} fill="none" strokeWidth="2" className="s-edge" />
    <path d={`M${-r * 0.55} 0H${r * 0.55}`} strokeWidth="2" strokeLinecap="round" className="s-edge" />
  </>
)
const Bottle = ({ liquid = 's-main', cap = 's-warm' }) => (
  <>
    <path d="M-9 -62H9V-54Q20 -50 20 -38V-6Q20 0 14 0H-14Q-20 0 -20 -6V-38Q-20 -50 -9 -54Z" className={liquid} />
    <rect x="-11" y="-72" width="22" height="13" rx="3.5" className={cap} />
    <rect x="-20" y="-35" width="40" height="24" className="s-white" />
    <path d="M-13 -28H3M-13 -20H11" strokeWidth="3" strokeLinecap="round" className="s-line-mid" />
    <path d="M-14 -44V-39" strokeWidth="3" strokeLinecap="round" stroke="#fff" strokeOpacity="0.55" />
  </>
)
const Plant = () => (
  <>
    <path d="M0 -22C-2 -40 -4 -48 0 -64" fill="none" strokeWidth="3" strokeLinecap="round" className="s-line-leaf" />
    <path d="M-1 -38C-20 -36 -27 -48 -26 -60C-11 -60 -2 -52 -1 -38Z" className="s-leaf" />
    <path d="M0 -30C18 -28 27 -39 27 -52C11 -53 1 -45 0 -30Z" className="s-leaf-dark" />
    <path d="M0 -60C-10 -70 -8 -84 1 -92C10 -83 11 -69 0 -60Z" className="s-leaf" />
    <path d="M-17 -24H17L13 0H-13Z" className="s-main" />
    <rect x="-20" y="-28" width="40" height="8" rx="3" className="s-deep" />
  </>
)
const Tick = ({ i = 0, ...rest }) => <Stroke i={i} d="M-9 0L-3 7L10 -8" strokeWidth="5" {...rest} />

// A colleague in a white coat and a hair cover, cut off at the waist.
const Person = ({ skin = '#7A4A2B', shade = '#633A20', shirt = 's-main', cap = 's-soft', glasses = false }) => (
  <>
    <path d="M-46 0V-34Q-46 -62 -18 -66H18Q46 -62 46 -34V0Z" className="s-white" />
    <path d="M-46 0V-34Q-46 -62 -18 -66H18Q46 -62 46 -34V0" fill="none" strokeWidth="2" className="s-edge" />
    <path d="M-14 -67L0 -38L14 -67Z" className={shirt} />
    <path d="M-10 -84H10V-66Q0 -56 -10 -66Z" fill={shade} />
    <path d="M-16 -67L-2 -36L-12 -44L-22 -46ZM16 -67L2 -36L12 -44L22 -46Z" className="s-white" />
    <path d="M-16 -67L0 -34L16 -67M0 -34V0M-30 -22V0M30 -22V0" fill="none" strokeWidth="2" strokeLinejoin="round" className="s-edge" />
    <rect x="12" y="-28" width="13" height="9" rx="2" className="s-warm" />
    <ellipse cx="0" cy="-101" rx="21" ry="24" fill={skin} />
    <path d="M-25 -105C-29 -134 -12 -143 0 -143C12 -143 29 -134 25 -105C14 -115 -14 -115 -25 -105Z" className={cap} />
    <path d="M-25 -105C-14 -115 14 -115 25 -105" fill="none" strokeWidth="3" strokeLinecap="round" className="s-line-mid" />
    {glasses && <path d="M-15 -101a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M3 -101a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M-3 -101H3" fill="none" strokeWidth="2" className="s-line" />}
    {!glasses && <><circle cx="-8" cy="-101" r="2.2" className="s-ink" /><circle cx="8" cy="-101" r="2.2" className="s-ink" /></>}
    <path d="M-6 -90Q0 -84 6 -90" fill="none" strokeWidth="2.4" strokeLinecap="round" stroke="#fff" />
  </>
)

const Backdrop = ({ d }) => <path d={d} className="s-pale scene-pop" />
const Ground = ({ x = 180, w = 150, y = 258 }) => <ellipse cx={x} cy={y} rx={w} ry="7" className="s-mid" opacity="0.55" />
const Sparkles = ({ points }) => points.map(([x, y, r = 4, look = 's-warm'], i) => (
  <Pop key={i} i={i + 9}><circle cx={x} cy={y} r={r} className={look} /></Pop>
))

// ---------- The scenes, on a page of 360 by 270 ----------

function Laboratory() {
  return (
    <>
      <Backdrop d="M52 150C34 82 96 24 172 30C254 20 338 66 326 152C322 214 262 236 182 236C108 238 64 210 52 150Z" />
      <Ground y={250} w={164} />
      <rect x="24" y="236" width="312" height="10" rx="5" className="s-deep" />
      {/* Microscope */}
      <Pop i={2}>
        <path d="M62 236Q62 222 78 222H150Q166 222 166 236Z" className="s-deep" />
        <path d="M134 222C170 206 172 146 130 128L122 144C148 158 146 198 116 208V222Z" className="s-main" />
        <rect x="72" y="188" width="62" height="9" rx="4" className="s-deep" />
        <g transform="rotate(-24 112 118)">
          <rect x="99" y="82" width="26" height="70" rx="6" className="s-main" />
          <rect x="103" y="62" width="18" height="24" rx="4" className="s-deep" />
          <rect x="99" y="104" width="26" height="10" className="s-warm" />
          <rect x="105" y="150" width="14" height="18" rx="3" className="s-deep" />
        </g>
        <circle cx="150" cy="176" r="10" className="s-warm" />
        <path d="M86 184h30" strokeWidth="5" strokeLinecap="round" className="s-line-bright" />
      </Pop>
      {/* Flask */}
      <Pop i={5}>
        <path d="M212 118V160L186 222Q182 236 196 236H254Q268 236 264 222L238 160V118Z" className="s-white" />
        <path d="M201 188H249L264 222Q268 236 254 236H196Q182 236 186 222Z" className="s-bright" />
        <path d="M201 188Q213 181 225 188T249 188" fill="none" strokeWidth="4" className="s-line-deep" opacity="0.35" />
        <path d="M212 118V160L186 222Q182 236 196 236H254Q268 236 264 222L238 160V118" fill="none" strokeWidth="3" strokeLinejoin="round" className="s-line" />
        <path d="M205 117H245" strokeWidth="6" strokeLinecap="round" className="s-line" />
      </Pop>
      <g className="scene-rise">
        {[[214, 214, 5], [234, 220, 4], [225, 202, 3.5], [226, 150, 4], [220, 104, 5], [231, 84, 7], [218, 62, 4]].map(([x, y, r], i) => (
          <Pop key={i} i={8 + i}><circle cx={x} cy={y} r={r} className={i < 3 ? 's-white' : 's-bright'} opacity={i < 3 ? 0.75 : 0.55} /></Pop>
        ))}
      </g>
      <Pop i={7} transform={at(302, 236, 0, 0.92)}><Plant /></Pop>
      <Pop i={9} transform={at(52, 104, -24, 0.86)}><Capsule left="s-warm" /></Pop>
      <Sparkles points={[[152, 52], [288, 78, 5, 's-main'], [44, 146, 5, 's-bright']]} />
    </>
  )
}

const BLISTER = range(8).map((i) => [i % 4, Math.floor(i / 4)])
function Medicines() {
  return (
    <>
      <Backdrop d="M44 146C40 74 110 32 186 34C268 34 330 84 322 156C314 220 244 238 172 234C100 234 48 208 44 146Z" />
      <Ground y={248} />
      <Pop i={1} transform={at(92, 244, 0, 1.55)}><Bottle /></Pop>
      {/* Carton */}
      <Pop i={3}>
        <path d="M146 122H242V244H146Z" className="s-white" />
        <path d="M242 122L268 108V230L242 244Z" className="s-mid" />
        <path d="M146 122L172 108H268L242 122Z" className="s-soft" />
        <path d="M146 176H242V212H146Z" className="s-main" />
        <path d="M242 176L268 162V198L242 212Z" className="s-deep" />
        <path d="M158 138H206M158 150H190" strokeWidth="5" strokeLinecap="round" className="s-line-mid" />
        <path d="M158 194H204" strokeWidth="6" strokeLinecap="round" stroke="#fff" />
        <g transform="translate(224 142) scale(0.5) rotate(-30)"><Capsule /></g>
        <path d="M146 122H242V244H146Z" fill="none" strokeWidth="2" className="s-edge" />
      </Pop>
      {/* Blister pack in front */}
      <Pop i={6} transform="rotate(-9 254 206)">
        <rect x="196" y="176" width="124" height="68" rx="10" className="s-deep" />
        <rect x="196" y="176" width="124" height="68" rx="10" fill="none" stroke="#fff" strokeWidth="3" />
        {BLISTER.map(([col, row], i) => (
          <g key={i} className="scene-pop" style={{ '--i': 9 + i }}>
            <circle cx={216 + col * 28} cy={195 + row * 30} r="10" className={i === 5 ? 's-navy' : 's-white'} />
            {i !== 5 && <path d={`M${210 + col * 28} ${195 + row * 30}h12`} strokeWidth="2" strokeLinecap="round" className="s-edge" />}
          </g>
        ))}
      </Pop>
      <g className="scene-drift">
        <Pop i={10} transform={at(118, 74, -28)}><Capsule left="s-warm" /></Pop>
        <Pop i={12} transform={at(284, 76, 24, 0.9)}><Capsule left="s-bright" /></Pop>
        <Pop i={13} transform={at(200, 66)}><Tablet /></Pop>
      </g>
      <Sparkles points={[[156, 48], [312, 128, 5, 's-main'], [52, 104, 4, 's-bright']]} />
    </>
  )
}

function Letter() {
  return (
    <>
      <Backdrop d="M40 158C28 88 92 40 166 44C246 30 330 72 324 150C320 216 250 238 178 236C104 240 50 216 40 158Z" />
      <Ground y={252} w={132} x={172} />
      <path d="M76 130L172 58L268 130V236H76Z" className="s-deep" />
      <Pop i={3} className="scene-lift">
        <path d="M96 84Q96 76 104 76H240Q248 76 248 84V206H96Z" className="s-white" />
        <path d="M114 104H196" strokeWidth="7" strokeLinecap="round" className="s-line-main" />
        <path d="M114 122H230M114 137H222M114 152H204" strokeWidth="5" strokeLinecap="round" className="s-line-mid" />
        <g transform="translate(224 98) scale(0.52) rotate(-32)"><Capsule /></g>
      </Pop>
      <path d="M76 134L162 190Q172 197 182 190L268 134V226Q268 238 256 238H88Q76 238 76 226Z" className="s-main" />
      <path d="M79 234L148 181M265 234L196 181" strokeWidth="3" strokeLinecap="round" className="s-line-deep" opacity="0.45" />
      <path d="M76 134L162 190Q172 197 182 190L268 134" fill="none" strokeWidth="3" strokeLinejoin="round" stroke="#fff" strokeOpacity="0.55" />
      <Stroke i={4} d="M52 208C16 176 20 104 66 82C98 68 108 96 88 100C64 104 84 42 150 34C206 26 250 44 288 42" strokeWidth="2.5" className="s-line-bright scene-dash" />
      <Pop i={13} className="scene-fly">
        <path d="M350 24L280 40L302 54Z" className="s-white" />
        <path d="M350 24L302 54L306 78Z" className="s-mid" />
        <path d="M350 24L306 78L316 60L340 68Z" className="s-bright" />
        <path d="M350 24L280 40L302 54L306 78L316 60L340 68Z" fill="none" strokeWidth="2.5" strokeLinejoin="round" className="s-line" />
      </Pop>
      <Pop i={9} transform={at(306, 238, 0, 0.8)}><Plant /></Pop>
      <Sparkles points={[[290, 104], [40, 128, 5, 's-main'], [236, 48, 4, 's-main']]} />
    </>
  )
}

const DAYS = range(15).map((i) => [i % 5, Math.floor(i / 5)])
function Calendar() {
  return (
    <>
      <Backdrop d="M46 152C32 86 98 32 176 34C256 30 330 82 322 156C312 222 246 236 178 236C106 238 54 214 46 152Z" />
      <Ground y={252} w={140} />
      <Pop i={1}>
        <rect x="82" y="62" width="176" height="182" rx="16" className="s-white" />
        <path d="M82 104V78Q82 62 98 62H242Q258 62 258 78V104Z" className="s-main" />
        <rect x="82" y="62" width="176" height="182" rx="16" fill="none" strokeWidth="2.5" className="s-edge" />
        <path d="M122 50V74M218 50V74" strokeWidth="9" strokeLinecap="round" className="s-line-deep" />
        <path d="M152 83H190" strokeWidth="6" strokeLinecap="round" stroke="#fff" />
      </Pop>
      {DAYS.map(([col, row], i) => (
        <Pop key={i} i={3 + i * 0.6}>
          <rect x={98 + col * 30} y={120 + row * 38} width="22" height="26" rx="6" className={i === 7 ? 's-warm' : i % 4 === 1 ? 's-soft' : 's-pale'} />
        </Pop>
      ))}
      <g transform="translate(169 171)"><Tick i={16} /></g>
      {/* Clock */}
      <Pop i={8}>
        <circle cx="272" cy="204" r="40" className="s-deep" />
        <circle cx="272" cy="204" r="31" className="s-white" />
        <path d="M272 182V204L287 212" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="s-line-main" />
        <circle cx="272" cy="204" r="4" className="s-deep" />
      </Pop>
      <g className="scene-drift">
        <Pop i={11} transform={at(60, 108, -34)}><Capsule left="s-bright" /></Pop>
        <Pop i={13} transform={at(296, 88, 22, 0.9)}><Capsule left="s-warm" /></Pop>
      </g>
      <Pop i={6} transform={at(58, 244, 0, 0.9)}><Plant /></Pop>
      <Sparkles points={[[284, 128, 5, 's-main'], [72, 60], [316, 142]]} />
    </>
  )
}

function Report() {
  return (
    <>
      <Backdrop d="M44 144C40 78 108 34 184 38C264 34 328 86 320 158C312 220 240 238 172 236C100 236 48 208 44 144Z" />
      <Ground y={252} w={132} />
      <Pop i={1} transform="rotate(-5 160 150)">
        <rect x="88" y="54" width="146" height="190" rx="14" className="s-deep" />
        <rect x="100" y="70" width="122" height="162" rx="6" className="s-white" />
        <path d="M136 46H186Q192 46 192 52V72H130V52Q130 46 136 46Z" className="s-warm" />
      </Pop>
      {range(4).map((i) => (
        <g key={i} transform={`rotate(-5 160 150) translate(122 ${102 + i * 34})`}>
          <Pop i={4 + i * 2}><circle r="10" className={i < 3 ? 's-soft' : 's-pale'} /></Pop>
          {i < 3 && <g transform="scale(0.55)"><Tick i={6 + i * 3} className="s-line-main" /></g>}
          <Stroke i={5 + i * 2} d={`M20 -4H${[84, 70, 78, 62][i]}`} strokeWidth="5" className="s-line-mid" />
          <Stroke i={6 + i * 2} d={`M20 7H${[58, 80, 48, 74][i]}`} strokeWidth="5" className="s-line-soft" />
        </g>
      ))}
      {/* A magnifying glass over a capsule */}
      <Pop i={9} className="scene-look">
        <path d="M270 216L304 246" strokeWidth="15" strokeLinecap="round" className="s-line-deep" />
        <circle cx="246" cy="186" r="43" className="s-white" />
        <circle cx="246" cy="186" r="43" className="s-soft" opacity="0.6" />
        <g transform="translate(246 186) rotate(-32) scale(1.1)"><Capsule /></g>
        <circle cx="246" cy="186" r="43" fill="none" strokeWidth="9" className="s-line-main" />
        <path d="M220 168Q227 156 240 153" fill="none" strokeWidth="5" strokeLinecap="round" stroke="#fff" strokeOpacity="0.9" />
      </Pop>
      <Pop i={12}>
        <path d="M264 58H318Q328 58 328 68V94Q328 104 318 104H292L276 118V104H264Q254 104 254 94V68Q254 58 264 58Z" className="s-main" />
        <path d="M291 92C278 83 277 71 285 70C289 70 291 74 291 76C291 74 293 70 297 70C305 71 304 83 291 92Z" className="s-white" />
      </Pop>
      <Sparkles points={[[66, 92], [58, 190, 5, 's-main'], [332, 140, 4, 's-bright']]} />
    </>
  )
}

function Talk() {
  return (
    <>
      <Backdrop d="M36 160C24 92 90 44 170 46C250 34 336 80 328 158C324 218 250 236 178 236C98 238 44 216 36 160Z" />
      <Ground y={252} w={158} />
      <Pop i={1} transform={at(106, 240)}><Person glasses skin="#8A5733" shade="#704325" /></Pop>
      <Pop i={3} transform={at(250, 240)}><Person shirt="s-deep" cap="s-mid" skin="#6B4026" shade="#55311B" /></Pop>
      <rect x="28" y="234" width="304" height="12" rx="6" className="s-deep" />
      <Pop i={5} transform={at(178, 234, 0, 0.7)}><Bottle liquid="s-bright" /></Pop>
      <Pop i={7}>
        <path d="M106 24H186Q198 24 198 36V66Q198 78 186 78H160L142 92L144 78H106Q94 78 94 66V36Q94 24 106 24Z" className="s-main" />
        <path d="M122 60L134 40H156L168 60M134 40L128 32M156 40L162 32" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" stroke="#fff" />
        {[[122, 60], [134, 40], [156, 40], [168, 60]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.5" className="s-warm" />)}
      </Pop>
      <Pop i={10}>
        <path d="M262 28H318Q328 28 328 38V66Q328 76 318 76H298L282 90L284 76H262Q252 76 252 66V38Q252 28 262 28Z" className="s-white" />
        <path d="M262 28H318Q328 28 328 38V66Q328 76 318 76H298L282 90L284 76H262Q252 76 252 66V38Q252 28 262 28Z" fill="none" strokeWidth="2.5" className="s-line-main" />
      </Pop>
      <g transform="translate(290 52)"><Tick i={14} className="s-line-main" /></g>
      <Sparkles points={[[60, 66], [226, 52, 5, 's-bright'], [40, 128, 5, 's-main']]} />
    </>
  )
}

function Care() {
  return (
    <>
      <Backdrop d="M42 150C32 80 104 34 180 36C262 32 328 82 322 154C314 218 248 238 178 236C104 238 50 212 42 150Z" />
      <Ground y={252} w={120} />
      {/* A mortar with leaves, where medicine began */}
      <Pop i={5}>
        <path d="M150 132C140 100 112 92 92 98C96 124 120 140 150 140Z" className="s-leaf" />
        <path d="M150 136C133 120 118 111 102 104" fill="none" strokeWidth="2.5" className="s-line-leaf" />
        <path d="M176 128C160 98 172 64 194 52C212 76 206 110 184 132Z" className="s-leaf-dark" />
        <path d="M180 128C184 102 188 82 193 64" fill="none" strokeWidth="2.5" className="s-line-leaf" />
        <path d="M206 136C212 112 236 100 262 106C260 130 236 144 210 142Z" className="s-leaf" />
        <path d="M210 138C226 126 240 116 254 110" fill="none" strokeWidth="2.5" className="s-line-leaf" />
      </Pop>
      <Pop i={2}>
        <path d="M232 70L250 80L204 158L184 148Z" className="s-warm" />
        <circle cx="244" cy="70" r="13" className="s-warm" />
        <path d="M100 138H260C262 184 236 214 206 220V230H226Q236 230 236 240V244H124V240Q124 230 134 230H154V220C124 214 98 184 100 138Z" className="s-main" />
        <rect x="92" y="130" width="176" height="17" rx="8.5" className="s-deep" />
        <path d="M118 160C121 182 132 198 146 206" fill="none" strokeWidth="6" strokeLinecap="round" stroke="#fff" strokeOpacity="0.35" />
        <path d="M180 200C160 186 158 168 170 166C176 166 180 171 180 175C180 171 184 166 190 166C202 168 200 186 180 200Z" className="s-white" />
      </Pop>
      <g className="scene-drift">
        <Pop i={9} transform={at(72, 78, -30)}><Capsule left="s-bright" /></Pop>
        <Pop i={11} transform={at(298, 122, 30, 0.95)}><Capsule left="s-warm" /></Pop>
        <Pop i={12} transform={at(136, 58)}><Tablet className="s-soft" /></Pop>
      </g>
      <Pop i={8} transform={at(300, 244, 0, 0.62)}><Bottle /></Pop>
      <Sparkles points={[[282, 58, 5, 's-main'], [54, 132], [230, 40, 4, 's-bright']]} />
    </>
  )
}

/** Comet's own: a capsule with a comet's tail. */
function Comet() {
  return (
    <>
      <Backdrop d="M46 148C38 78 108 30 184 36C266 34 330 86 320 158C310 222 238 238 170 236C98 236 52 210 46 148Z" />
      <Stroke i={1} d="M54 214C104 178 150 142 206 104" strokeWidth="16" className="s-line-soft" />
      <Stroke i={3} d="M44 178C98 156 146 128 196 96" strokeWidth="8" className="s-line-bright" />
      <Stroke i={4} d="M92 232C140 192 180 156 222 116" strokeWidth="8" className="s-line-warm" />
      <Stroke i={6} d="M118 124C142 116 162 106 184 92" strokeWidth="5" className="s-line-main" />
      <Stroke i={7} d="M168 206C190 184 208 164 228 136" strokeWidth="5" className="s-line-main" />
      <Pop i={6} className="scene-fly" transform={at(236, 86, -34, 2.05)}><Capsule left="s-white" right="s-main" /></Pop>
      {[[96, 78, 1], [302, 164, 1.2], [142, 52, 0.7], [280, 208, 0.7]].map(([x, y, s], i) => (
        <Pop key={i} i={9 + i} transform={at(x, y, 0, s)}><path d="M0 -13L3.4 -3.4L13 0L3.4 3.4L0 13L-3.4 3.4L-13 0L-3.4 -3.4Z" className={i % 2 ? 's-main' : 's-warm'} /></Pop>
      ))}
      <Sparkles points={[[70, 126, 5, 's-bright'], [320, 112, 4, 's-main'], [206, 222, 5, 's-main'], [180, 52, 4, 's-warm']]} />
    </>
  )
}

function Lock() {
  return (
    <>
      <Backdrop d="M44 150C36 82 104 34 180 38C262 32 328 84 320 156C312 220 244 238 176 236C104 238 50 212 44 150Z" />
      <Ground y={252} w={116} />
      <Pop i={4} className="scene-lift"><path d="M138 132V100A42 42 0 0 1 222 100V132" fill="none" strokeWidth="17" className="s-line-deep" /></Pop>
      <Pop i={1}>
        <rect x="112" y="124" width="136" height="118" rx="24" className="s-main" />
        <path d="M130 146V190" strokeWidth="7" strokeLinecap="round" stroke="#fff" strokeOpacity="0.35" />
        <circle cx="180" cy="174" r="18" className="s-white" />
        <path d="M172 178H188L192 214H168Z" className="s-white" />
      </Pop>
      <g className="scene-drift">
        <Pop i={8} transform={at(74, 112, -30)}><Capsule left="s-bright" /></Pop>
        <Pop i={10} transform={at(290, 106, 28)}><Capsule left="s-warm" /></Pop>
        <Pop i={11} transform={at(78, 196)}><Tablet /></Pop>
      </g>
      <Pop i={6} transform={at(296, 242, 0, 0.9)}><Plant /></Pop>
      <Sparkles points={[[106, 62], [262, 62, 5, 's-main'], [326, 172, 4, 's-bright']]} />
    </>
  )
}

// ---------- Wide drawings ----------

/** The filling line: empty bottles, filling, capping, packing and the van to the pharmacy. */
function Line() {
  return (
    <>
      <path d="M0 196C130 130 250 176 380 140S660 96 800 134S1060 168 1200 120V240H0Z" className="s-pale" />
      {/* Mixing tank */}
      <Pop i={1}>
        <path d="M40 74Q40 40 92 40T144 74V166Q144 180 130 180H54Q40 180 40 166Z" className="s-mid" />
        <path d="M40 104H144V166Q144 180 130 180H54Q40 180 40 166Z" className="s-main" />
        <path d="M40 104Q66 94 92 104T144 104" fill="none" strokeWidth="4" stroke="#fff" strokeOpacity="0.55" />
        <path d="M56 74V150" strokeWidth="7" strokeLinecap="round" stroke="#fff" strokeOpacity="0.45" />
        <path d="M92 40V22M74 22H110" strokeWidth="7" strokeLinecap="round" className="s-line-deep" />
        <circle cx="116" cy="130" r="12" className="s-white" />
        <path d="M116 130L122 123" strokeWidth="3" strokeLinecap="round" className="s-line-deep" />
        <path d="M58 180V204M126 180V204" strokeWidth="9" strokeLinecap="round" className="s-line-deep" />
      </Pop>
      <Stroke i={5} d="M144 82H222Q240 82 240 64V38Q240 24 254 24H336Q350 24 350 38V56" strokeWidth="12" className="s-line-bright" />
      {/* Filler */}
      <Pop i={7}>
        <rect x="302" y="50" width="152" height="30" rx="10" className="s-deep" />
        {range(3).map((i) => <path key={i} d={`M${330 + i * 48} 80h12v14l-3 8h-6l-3 -8Z`} className="s-warm" />)}
        <path d="M316 65H346" strokeWidth="5" strokeLinecap="round" stroke="#fff" strokeOpacity="0.6" />
        <circle cx="436" cy="65" r="5" className="s-warm" />
      </Pop>
      {/* Capper */}
      <Pop i={11}>
        <path d="M560 26H620V72H608V92H572V72H560Z" className="s-main" />
        <rect x="550" y="18" width="80" height="16" rx="8" className="s-deep" />
        <path d="M574 46H606" strokeWidth="5" strokeLinecap="round" stroke="#fff" strokeOpacity="0.6" />
      </Pop>
      <g className="scene-convey">
        {range(6).map((i) => <g key={i} transform={at(192 + i * 48, 184)}><path d="M-9 -62H9V-54Q20 -50 20 -38V-6Q20 0 14 0H-14Q-20 0 -20 -6V-38Q-20 -50 -9 -54Z" className={i < 3 ? 's-white' : 's-main'} /><path d="M-9 -62H9V-54Q20 -50 20 -38V-6Q20 0 14 0H-14Q-20 0 -20 -6V-38Q-20 -50 -9 -54Z" fill="none" strokeWidth="2.5" className="s-line" /></g>)}
        {range(6).map((i) => <g key={i} transform={at(496 + i * 50, 184)}><Bottle /></g>)}
      </g>
      <rect x="164" y="184" width="640" height="16" rx="8" className="s-deep" />
      {range(14).map((i) => <circle key={i} cx={184 + i * 46} cy="192" r="4.5" className="s-warm" />)}
      <path d="M204 200V222M484 200V222M764 200V222" strokeWidth="9" strokeLinecap="round" className="s-line-deep" />
      {/* Cartons */}
      <Pop i={14}>
        <path d="M834 134H900V196H834Z" className="s-warm" /><path d="M834 134H900V150H834Z" className="s-white" opacity="0.5" />
        <path d="M846 72H890V134H846Z" className="s-soft" /><path d="M846 92H890V110H846Z" className="s-main" />
        <path d="M850 180H874M850 170H884" strokeWidth="4" strokeLinecap="round" className="s-line-deep" opacity="0.5" />
        <rect x="822" y="196" width="92" height="9" rx="4" className="s-deep" />
        <path d="M836 205V216M868 205V216M900 205V216" strokeWidth="8" className="s-line-deep" />
      </Pop>
      {/* Van */}
      <Pop i={17} className="scene-drive">
        <path d="M944 88Q944 78 954 78H1078V196H944Z" className="s-white" />
        <path d="M1078 108H1118Q1126 108 1130 115L1150 150Q1154 156 1154 164V196H1078Z" className="s-main" />
        <path d="M1092 120H1114L1132 150H1092Z" className="s-soft" />
        <path d="M944 160H1078V174H944Z" className="s-main" />
        <g transform="translate(1010 120) rotate(-28) scale(1.15)"><Capsule left="s-warm" /></g>
        <path d="M944 88Q944 78 954 78H1078V196H944Z" fill="none" strokeWidth="2.5" className="s-edge" />
        <rect x="1144" y="170" width="12" height="10" rx="3" className="s-warm" />
        {[982, 1112].map((x) => <g key={x}><circle cx={x} cy="198" r="19" className="s-deep" /><circle cx={x} cy="198" r="8" className="s-white" /></g>)}
      </Pop>
      <path d="M12 221H1188" strokeWidth="5" strokeLinecap="round" className="s-line-mid" />
    </>
  )
}

const Acacia = () => (
  <>
    <path d="M0 0C2 -18 -2 -26 -10 -40M0 -16C4 -28 10 -34 18 -42" fill="none" strokeWidth="5" strokeLinecap="round" stroke="#7A5638" />
    <path d="M-44 -44C-42 -60 -16 -68 2 -64C22 -72 50 -60 50 -46C38 -38 -30 -36 -44 -44Z" className="s-leaf" />
    <path d="M-28 -52C-18 -62 4 -62 16 -56" fill="none" strokeWidth="4" strokeLinecap="round" stroke="#fff" strokeOpacity="0.3" />
  </>
)
/** Machakos: the hills, acacias and a plant on the road. */
function Hills() {
  return (
    <>
      <circle cx="1130" cy="66" r="34" className="s-warm scene-sun" />
      <path d="M0 150C160 60 300 96 440 116S700 40 880 78S1220 150 1440 84V220H0Z" className="s-soft" />
      <path d="M0 176C180 118 360 150 560 152S900 110 1100 136S1320 168 1440 142V220H0Z" className="s-mid" />
      <g transform="translate(610 158)">
        <path d="M0 0V-52L34 -70V-52L68 -70V-52L102 -70V0Z" className="s-white" />
        <path d="M102 0V-46H190V0Z" className="s-pale" />
        <path d="M0 -14H190V0H0Z" className="s-main" />
        <path d="M14 -38H30M44 -38H60M74 -38H90M116 -32H132M144 -32H160" strokeWidth="9" className="s-line-bright" />
        <rect x="166" y="-34" width="14" height="22" className="s-deep" />
        <path d="M200 0V-58Q200 -68 214 -68T228 -58V0ZM234 0V-46Q234 -56 246 -56T258 -46V0Z" className="s-bright" />
        <path d="M206 -52V-12M240 -40V-12" strokeWidth="4" strokeLinecap="round" stroke="#fff" strokeOpacity="0.5" />
        <path d="M0 0V-52L34 -70V-52L68 -70V-52L102 -70V-46H190V0" fill="none" strokeWidth="2" strokeLinejoin="round" className="s-edge" />
      </g>
      {[[120, 152, 1.1], [250, 158, 0.75], [470, 164, 0.9], [940, 146, 1], [1050, 150, 0.7], [1296, 164, 1.2]].map(([x, y, s]) => <g key={x} transform={at(x, y, 0, s)}><Acacia /></g>)}
      <path d="M0 192C240 160 480 176 720 184S1200 200 1440 172V220H0Z" className="s-main" />
      <path d="M0 208C300 184 620 196 860 204S1260 206 1440 196" fill="none" strokeWidth="3" strokeDasharray="20 18" stroke="#fff" strokeOpacity="0.6" />
    </>
  )
}

export const SCENES = {
  laboratory: [Laboratory, 360, 270],
  medicines: [Medicines, 360, 270],
  letter: [Letter, 360, 270],
  calendar: [Calendar, 360, 270],
  report: [Report, 360, 270],
  talk: [Talk, 360, 270],
  care: [Care, 360, 270],
  comet: [Comet, 360, 270],
  lock: [Lock, 360, 270],
  line: [Line, 1200, 240],
  hills: [Hills, 1440, 220],
}

/** `scene` is a name above. Set the size with `className`. `fill` crops a wide drawing to its box, `dark` is for a deep panel. */
export default function SceneArt({ scene, className = '', fill = false, dark = false }) {
  const ref = useRef(null)
  useEffect(() => revealWhenSeen(ref.current), [])
  const [Drawing, width, height] = SCENES[scene]
  return (
    <div ref={ref} aria-hidden="true" data-scene={scene} className={`scene ${dark ? 'scene-dark' : ''} ${className}`}>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio={fill ? 'xMidYMax slice' : undefined} focusable="false">
        <Drawing />
      </svg>
    </div>
  )
}
