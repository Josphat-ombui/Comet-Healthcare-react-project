/** A carbon ring, the shape at the heart of most medicines: the assistant's sign. */
const Ring = ({ size = 38, className = '' }) => (
  <svg viewBox="0 0 40 40" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" className={`shrink-0 ${className}`} aria-hidden="true">
    <path d="M20 4 33.9 12v16L20 36 6.1 28V12Z" />
    <path d="M20 9.5 29.1 14.8M29.1 25.2 20 30.5M10.9 25.2V14.8" opacity="0.65" />
  </svg>
)

export default Ring
