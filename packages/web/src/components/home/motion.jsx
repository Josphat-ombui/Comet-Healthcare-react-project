// Shared motion primitives. JavaScript only notices when something comes into
// view; styles/motion.css draws the movement and leaves it out for visitors
// who prefer reduced motion.
import { useEffect, useRef } from 'react'
import { revealWhenSeen } from '../../lib/reveal.js'

/**
 * Brings its content in the first time it is seen: words rise a little, and
 * with `from="photo"` the photo inside is uncovered. `delay` is in seconds.
 */
export function Reveal({ children, delay = 0, from = 'up', className = '', as: Tag = 'div' }) {
  const ref = useRef(null)
  useEffect(() => revealWhenSeen(ref.current), [])
  return (
    <Tag ref={ref} data-reveal={from} className={className} style={delay ? { '--reveal-delay': `${delay}s` } : undefined}>
      {children}
    </Tag>
  )
}
