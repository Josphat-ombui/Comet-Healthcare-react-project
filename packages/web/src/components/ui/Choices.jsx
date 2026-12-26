import { AlertCircle } from 'lucide-react'

/**
 * A question answered with radio buttons, or with checkboxes when `value` is a
 * list. `choices` maps each stored value to the words people see.
 */
export default function Choices({ id, legend, hint, error, required, choices, value, onChange, columns = false }) {
  const multiple = Array.isArray(value)
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <fieldset id={id} aria-describedby={describedBy} className="min-w-0">
      <legend className="label">
        {legend}
        {required && <span className="text-danger" aria-hidden="true"> *</span>}
        {required && <span className="sr-only"> (required)</span>}
      </legend>
      {hint && <p id={`${id}-hint`} className="field-hint mb-3 mt-0">{hint}</p>}
      <div className={`grid gap-2 ${columns ? 'sm:grid-cols-2' : ''}`}>
        {Object.entries(choices).map(([code, label]) => {
          const checked = multiple ? value.includes(code) : value === code
          return (
            <label
              key={code}
              className={`choice flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 py-2.5 text-sm text-ink transition-colors focus-within:ring-4 focus-within:ring-primary/15 ${
                checked ? 'border-primary bg-primary-50 font-semibold' : error ? 'border-danger/60 bg-white' : 'border-mist bg-white hover:border-primary/40'
              }`}
            >
              <input
                type={multiple ? 'checkbox' : 'radio'}
                name={id}
                value={code}
                checked={checked}
                onChange={() => onChange(code)}
                className="h-5 w-5 shrink-0 accent-primary"
              />
              {label}
            </label>
          )
        })}
      </div>
      {error && (
        <p id={`${id}-error`} className="field-error">
          <AlertCircle size={13} aria-hidden="true" />
          {error}
        </p>
      )}
    </fieldset>
  )
}
