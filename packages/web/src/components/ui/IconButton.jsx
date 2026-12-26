// Square button with an icon only. `label` is its name for screen readers and
// the tooltip.
export default function IconButton({ icon: Icon, label, active = false, danger = false, iconClassName = '', className = '', ...rest }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors disabled:pointer-events-none disabled:opacity-55 ${
        danger ? 'text-danger hover:bg-danger-light' : `hover:bg-primary-50 hover:text-primary ${active ? 'text-primary' : 'text-slate'}`
      } ${className}`}
      {...rest}
    >
      <Icon size={18} aria-hidden="true" className={iconClassName} />
    </button>
  )
}
