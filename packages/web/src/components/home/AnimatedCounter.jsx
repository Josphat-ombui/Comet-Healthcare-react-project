import { useEffect, useRef } from 'react'
import { revealWhenSeen } from '../../lib/reveal.js'

/**
 * Counts from 0 to `value` the first time it is seen. CSS does the counting on
 * top of the real number, so the text is always right and never changes width.
 */
export default function AnimatedCounter({ value, suffix = '', prefix = '' }) {
  const ref = useRef(null)
  useEffect(() => revealWhenSeen(ref.current), [])
  return (
    <span>{prefix}<span ref={ref} className="count-up" style={{ '--count-to': value }}>{value}</span>{suffix}</span>
  )
}
