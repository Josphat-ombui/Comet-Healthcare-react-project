// The drawing over "Message received" and the like: a tick that draws itself and a few tablets.
const BITS = [[-62, -30, -35, 'bg-warm'], [60, -36, 30, 'bg-primary'], [-66, 22, 20, 'bg-primary-300'], [66, 20, -25, 'bg-warm'], [-22, -62, 70, 'bg-primary-300'], [26, 62, 60, 'bg-primary']]

export default function DoneMark({ className = '' }) {
  return (
    <div className={`done-mark ${className}`} aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="24" cy="24" r="21" pathLength="1" className="done-ring" />
        <path d="M14 25l7 7 13-15" pathLength="1" className="done-tick" />
      </svg>
      {BITS.map(([x, y, turn, colour], i) => <span key={i} className={`done-bit ${colour}`} style={{ '--x': `${x}px`, '--y': `${y}px`, '--r': `${turn}deg` }} />)}
    </div>
  )
}
