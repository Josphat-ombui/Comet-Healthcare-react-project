// Shared motion primitives. JavaScript only notices when something comes into
// view; styles/motion.css draws the movement and leaves it out for visitors
// who prefer reduced motion.
import { useEffect, useRef } from 'react'
import { revealWhenSeen } from '../../lib/reveal.js'

function useReveal() {
  const ref = useRef(null)
  useEffect(() => revealWhenSeen(ref.current), [])
  return ref
}

/**
 * Moves its content into place the first time it is seen. `from` is up, left,
 * right, zoom, or photo (also settles the photo inside). `delay` is in seconds.
 */
export function Reveal({ children, delay = 0, from = 'up', className = '', as: Tag = 'div' }) {
  const ref = useReveal()
  return (
    <Tag ref={ref} data-reveal={from} className={className} style={delay ? { '--reveal-delay': `${delay}s` } : undefined}>
      {children}
    </Tag>
  )
}

/**
 * Items inside that come into view together follow one another, `stagger`
 * seconds apart. `from` is how they arrive: up, flip, tilt, wipe or hex (opens
 * like a carbon ring).
 */
export function Stagger({ children, className = '', delay = 0, stagger = 0.09, from = 'up', as: Tag = 'div', ...rest }) {
  return (
    <Tag data-stagger={from} className={className} style={{ '--reveal-delay': `${delay}s`, '--reveal-step': `${stagger}s` }} {...rest}>
      {children}
    </Tag>
  )
}

export function StaggerItem({ children, className = '', from = 'up', as: Tag = 'div' }) {
  const ref = useReveal()
  return <Tag ref={ref} data-reveal={from} className={className}>{children}</Tag>
}
