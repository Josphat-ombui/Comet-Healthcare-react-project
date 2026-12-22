// Recipients as removable names, with colleagues suggested while typing.

import { useId, useState } from 'react'
import { X } from 'lucide-react'
import { addPeople, nameOf, parsePeople, samePerson } from './mail.js'

export default function PeopleField({ label, people, onChange, suggestions, autoFocus = false, children }) {
  const id = useId()
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [error, setError] = useState('')

  const query = text.trim().toLowerCase()
  const options = suggestions
    .filter((person) => !people.some((other) => samePerson(other, person)))
    .filter((person) => !query || `${person.name} ${person.title || ''} ${person.address}`.toLowerCase().includes(query))
    .slice(0, 8)
  const shown = open && options.length > 0

  function choose(person) {
    onChange(addPeople(people, [{ name: person.name, address: person.address }]))
    setText('')
    setActive(-1)
    setError('')
  }

  /** Turn what was typed into recipients and leave anything that is not an address. */
  function commit(value) {
    const { found, left } = parsePeople(value)
    if (found.length) onChange(addPeople(people, found))
    setText(left)
    setError(left ? `“${left}” is not a full email address` : '')
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!options.length) return
      event.preventDefault()
      setOpen(true)
      setActive((index) => (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length)
    } else if (event.key === 'Enter' || (event.key === 'Tab' && text && shown && active >= 0)) {
      event.preventDefault()
      const pick = shown && (options[active] || (query && !parsePeople(text).found.length && options[0]))
      if (pick) choose(pick)
      else if (query) commit(text)
    } else if (event.key === 'Escape' && shown) {
      event.stopPropagation()
      setOpen(false)
    } else if (event.key === 'Backspace' && !text && people.length) {
      onChange(people.slice(0, -1))
    }
  }

  return (
    <div className="relative border-b border-mist">
      <div className="flex items-start gap-2 px-4 sm:px-5">
        <label htmlFor={id} className="w-10 shrink-0 pt-3 text-sm text-slate">{label}</label>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 py-1.5">
          {people.map((person) => (
            <span key={person.address} className="inline-flex max-w-full items-center bg-primary-50 pl-2.5 text-sm text-ink" title={person.address}>
              <span className="truncate">{nameOf(person)}</span>
              <button type="button" aria-label={`Remove ${nameOf(person)}`} className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center text-slate hover:text-danger" onClick={() => onChange(people.filter((other) => other !== person))}>
                <X size={14} aria-hidden="true" />
              </button>
            </span>
          ))}
          <input
            id={id}
            role="combobox"
            type="text"
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus={autoFocus}
            aria-autocomplete="list"
            aria-expanded={shown}
            aria-controls={`${id}-list`}
            aria-activedescendant={shown && active >= 0 ? `${id}-${active}` : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className="h-9 min-w-36 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-slate"
            placeholder={people.length ? '' : 'Name or email address'}
            value={text}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onChange={(event) => {
              const { value } = event.target
              setOpen(true)
              setActive(-1)
              if (/[,;\n]/.test(value)) commit(value)
              else { setText(value); setError('') }
            }}
            onKeyDown={onKeyDown}
            onBlur={() => { setOpen(false); setActive(-1); if (query) commit(text) }}
          />
        </div>
        {children}
      </div>
      {error && <p id={`${id}-error`} role="alert" className="px-4 pb-2 text-xs font-medium text-danger sm:px-5">{error}</p>}
      <ul id={`${id}-list`} role="listbox" aria-label="Suggested people" hidden={!shown} className="absolute inset-x-3 top-full z-20 max-h-72 overflow-y-auto border border-mist bg-white shadow-pop">
        {shown && options.map((person, index) => (
          <li
            key={person.address}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === active}
            className={`cursor-pointer px-4 py-2.5 ${index === active ? 'bg-primary-50' : 'hover:bg-primary-50'}`}
            // Keep the field focused, so that choosing does not count as leaving it.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(person)}
          >
            <span className="block truncate text-sm font-semibold text-ink">{nameOf(person)}</span>
            <span className="block truncate text-xs text-slate">{[person.title, person.address].filter(Boolean).join(' · ')}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
