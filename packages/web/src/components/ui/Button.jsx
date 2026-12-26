import { Link } from './SmartLink.jsx'

// Polymorphic button — renders a <Link>, <a> or <button> based on `to`/`href`.
// `cta` is an editable `{ label, to }`; the button disappears when it has no label.
const VARIANTS = {
  primary: 'btn btn-primary',
  secondary: 'btn btn-secondary',
  outline: 'btn btn-outline',
  outlineLight: 'btn btn-outline-light',
  onDeep: 'btn btn-on-deep',
  ghost: 'btn btn-ghost',
  danger: 'btn btn-danger',
}

const SIZES = {
  sm: 'btn-sm',
  md: 'btn-md',
  lg: 'btn-lg',
}

export default function Button({
  to,
  cta,
  href,
  variant = 'primary',
  size = 'md',
  block = false,
  loading = false,
  className = '',
  children,
  ...rest
}) {
  const classes = [
    VARIANTS[variant] || VARIANTS.primary,
    SIZES[size] || SIZES.md,
    block ? 'btn-block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  if (cta && !cta.label) return null

  const content = loading ? (
    <>
      <span aria-hidden="true" className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
      {children}
    </>
  ) : (
    children
  )

  if (to || cta) {
    return (
      <Link to={cta ? cta.to : to} className={classes} aria-busy={loading} {...rest}>
        {content}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} className={classes} aria-busy={loading} {...rest}>
        {content}
      </a>
    )
  }
  return (
    <button type={rest.type || 'button'} className={classes} aria-busy={loading} {...rest}>
      {content}
    </button>
  )
}