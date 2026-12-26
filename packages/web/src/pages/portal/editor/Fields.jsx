import { createContext, useContext, useEffect, useId, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, Copy, ImageOff, Images, Plus, Trash2 } from 'lucide-react'
import { getAt, isObject, isSafeLink, listItemShape, MAX_ITEMS } from '../../../content/model.js'
import { ICONS } from '../../../lib/icons.jsx'
import { thumbnail } from '../../../lib/media.js'
import { ROUTES } from '../../../lib/navigation.js'
import { DESIGNS, PALETTES, promptLook } from '../../../lib/prompts.js'
import { cardColours } from '../../../lib/theme.js'
import BookingHours from './BookingHours.jsx'
import ColourProfiles from './ColourProfiles.jsx'
import { DrawingPicker, TonePicker } from './LookFields.jsx'
import PhotoLibrary from './PhotoLibrary.jsx'
import { fieldChoices, fieldLabel, isFolded, isHiddenField, isLookField, isQuestion, itemPhoto, itemTitle, PAGES } from './places.js'

/** { content, update(path, value, options), commit(path, before, after), focus: { path }, onItem(path), tryTheme(id) } */
export const EditorContext = createContext(null)
const useEditor = () => useContext(EditorContext)

const PHOTO_KEYS = new Set(['image', 'secondaryImage', 'logo'])
// These are edited together with their photo.
const PHOTO_DETAILS = { image: ['imageAlt', 'alt', 'focus'], secondaryImage: ['secondaryImageAlt'], logo: [] }
// Edited together with the days for bookings.
const WITH_DAYS = new Set(['bookingFrom', 'bookingUntil'])
const NUMBER_KEYS = new Set(['yearsExperience', 'reviewsCount', 'rating'])
const INPUT_TYPES = { email: 'email', phone: 'tel', whatsapp: 'tel' }
const HINTS = {
  rating: 'From 1 to 5. Leave empty to show no stars.',
  reviewsCount: 'Leave empty to hide it.',
  highlight: 'Follows the title, usually in colour.',
  whatsapp: 'With the country code, for example +254 700 000 000. Leave empty to hide WhatsApp.',
}

const keyOf = (path) => path.split('.').pop()
const isButton = (value) => isObject(value) && Object.keys(value).sort().join() === 'label,to'

/** Scrolls to and focuses the field chosen in the preview, a search or a warning. */
function useFocusTarget(path) {
  const { focus } = useEditor()
  const ref = useRef(null)
  useEffect(() => {
    if (focus?.path !== path || !ref.current) return
    ref.current.scrollIntoView({ block: 'center' })
    ref.current.focus({ preventScroll: true })
    const end = ref.current.value?.length
    if (ref.current.tagName === 'TEXTAREA') ref.current.setSelectionRange(end, end)
  }, [focus, path])
  return ref
}

// ----------------------------------------------------------------------- text

const GROWS = typeof CSS !== 'undefined' && CSS.supports?.('field-sizing', 'content')

/** A box as tall as its text. Pages show text as one flowing paragraph, so Enter does nothing. */
function TextBox({ ref, value, className = '', ...rest }) {
  useEffect(() => {
    if (GROWS || !ref.current) return
    ref.current.style.height = 'auto'
    ref.current.style.height = `${ref.current.scrollHeight + 2}px`
  }, [ref, value])
  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      className={`textarea block field-sizing-content resize-none ${className}`}
      onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault() }}
      {...rest}
    />
  )
}

function TextField({ path, label }) {
  const { content, update, commit, problems } = useEditor()
  const id = useId()
  const ref = useFocusTarget(path)
  const before = useRef('')
  const key = keyOf(path)
  const value = getAt(content, path)
  const problem = problems.find((item) => item.path === path)
  const single = INPUT_TYPES[key] || NUMBER_KEYS.has(key)
  const shared = {
    ref,
    id,
    value,
    onFocus: () => { before.current = value },
    onBlur: () => commit(path, before.current, value),
    onChange: (event) => update(path, event.target.value, { typing: true }),
    'aria-invalid': problem ? true : undefined,
    'aria-describedby': problem || HINTS[key] ? `${id}-hint` : undefined,
  }
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {single
        ? <input {...shared} type={INPUT_TYPES[key] || 'text'} inputMode={NUMBER_KEYS.has(key) ? 'decimal' : undefined} className="input" />
        : <TextBox {...shared} />}
      {problem
        ? <p id={`${id}-hint`} className="field-error">{problem.message}</p>
        : HINTS[key] && <p id={`${id}-hint`} className="field-hint">{HINTS[key]}</p>}
    </div>
  )
}

function Toggle({ path, label }) {
  const { content, update } = useEditor()
  const ref = useFocusTarget(path)
  const on = getAt(content, path)
  return (
    <button ref={ref} type="button" role="switch" aria-checked={on} onClick={() => update(path, !on)} className="flex min-h-11 w-full items-center justify-between gap-4 text-left">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <span aria-hidden="true" className={`relative h-7 w-12 shrink-0 transition-colors ${on ? 'bg-primary' : 'bg-slate/50'}`}>
        <span className={`absolute top-1 h-5 w-5 bg-white transition-all ${on ? 'left-6' : 'left-1'}`} />
      </span>
    </button>
  )
}

// ---------------------------------------------------------------------- links

const OTHER = 'other'

function LinkTarget({ path, label = 'Where it goes' }) {
  const { content, update, problems } = useEditor()
  const id = useId()
  const ref = useFocusTarget(path)
  const value = getAt(content, path)
  const pages = [
    ...PAGES.map((page) => [page.url, page.label]),
    ...content.experts.profiles.items.filter((person) => person.slug).map((person) => [`${ROUTES.experts}/${person.slug}`, `${person.name}’s page`]),
    ['/login', 'Sign in'],
  ]
  if (value && isSafeLink(value) && !/^(https?:|mailto:|tel:)/i.test(value) && !pages.some(([to]) => to === value)) {
    const base = PAGES.find((page) => page.url === value.split(/[?#]/)[0])
    pages.push([value, value.startsWith('#') ? 'A section on the same page' : `${base?.label || value}${value.includes('?') ? ', with a topic chosen' : value.includes('#') ? ', at a section' : ''}`])
  }
  const [custom, setCustom] = useState(false)
  const listed = !custom && pages.some(([to]) => to === value)
  const problem = problems.find((item) => item.path === path)
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <select
        ref={ref}
        id={id}
        className="select"
        value={listed ? value : value || custom ? OTHER : ''}
        onChange={(event) => {
          setCustom(event.target.value === OTHER)
          update(path, event.target.value === OTHER ? '' : event.target.value)
        }}
      >
        <option value="" disabled>Choose a page</option>
        {pages.map(([to, name]) => <option key={to} value={to}>{name}</option>)}
        <option value={OTHER}>Another website, email or phone number</option>
      </select>
      {!listed && (value || custom) && (
        <input
          className="input mt-2"
          aria-label="Web address, email or phone number"
          placeholder="www.example.com, name@example.com or +254…"
          value={value}
          onChange={(event) => update(path, event.target.value, { typing: true })}
          onBlur={() => update(path, completeLink(value), { typing: true })}
        />
      )}
      {problem && <p className="field-error">{problem.message}</p>}
    </div>
  )
}

/** Turn what people naturally type into a working link. */
export function completeLink(text) {
  const value = text.trim()
  if (!value || isSafeLink(value)) return value
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return `mailto:${value}`
  if (/^\+?[\d ()-]{7,}$/.test(value)) return `tel:${value.replace(/[^\d+]/g, '')}`
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(value)) return `https://${value}`
  return value
}

function ButtonField({ path, label }) {
  const { content } = useEditor()
  const value = getAt(content, path)
  return (
    <fieldset className="min-w-0 border border-mist bg-white p-4">
      <legend className="px-1 text-[0.8125rem] font-semibold text-slate">{label}</legend>
      <div className="grid grid-cols-1 gap-4">
        <TextField path={`${path}.label`} label="Words" />
        <LinkTarget path={`${path}.to`} />
      </div>
      {!value.label && <p className="field-hint">Hidden, because it has no words.</p>}
    </fieldset>
  )
}

// --------------------------------------------------------------------- photos

const FOCUS_STEPS = [0, 50, 100]
const FOCUS_NAMES = [['top left', 'top', 'top right'], ['left', 'middle', 'right'], ['bottom left', 'bottom', 'bottom right']]

function PhotoField({ path, label }) {
  const { content, update, commit } = useEditor()
  const ref = useFocusTarget(path)
  const [open, setOpen] = useState(false)
  const value = getAt(content, path)
  const parent = path.includes('.') ? path.slice(0, path.lastIndexOf('.')) : ''
  const siblings = getAt(content, parent)
  const details = PHOTO_DETAILS[keyOf(path)].filter((key) => key in siblings)
  const wordsKey = details.find((key) => key !== 'focus')
  const choose = (url) => {
    update(path, url)
    commit(path, value, url)
    setOpen(false)
  }
  return (
    <div>
      <span className="label">{label}</span>
      <div className="relative">
        {value
          ? <img src={thumbnail(value)} alt="" className={`w-full border border-mist bg-ice ${keyOf(path) === 'logo' ? 'h-24 object-contain p-3' : 'aspect-video object-cover'}`} style={{ objectPosition: siblings.focus }} />
          : <div className="flex h-24 items-center justify-center gap-2 border border-dashed border-mist bg-cream text-sm text-slate"><ImageOff size={17} aria-hidden="true" /> {keyOf(path) === 'logo' ? 'The standard logo is shown' : 'No photo'}</div>}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button ref={ref} type="button" onClick={() => setOpen(true)} className="btn btn-outline btn-sm"><Images size={15} aria-hidden="true" /> {value ? 'Change photo' : 'Choose a photo'}</button>
        {value && <button type="button" onClick={() => choose('')} className="btn btn-ghost btn-sm">Remove</button>}
      </div>
      {details.includes('focus') && value && (
        <div className="mt-3">
          <span className="label">Part of the photo to keep in view</span>
          <div className="grid w-32 grid-cols-3 gap-1" role="group" aria-label="Part of the photo to keep in view">
            {FOCUS_STEPS.flatMap((y, row) => FOCUS_STEPS.map((x, column) => {
              const position = `${x}% ${y}%`
              const selected = siblings.focus === position || (siblings.focus === 'center' && row === 1 && column === 1)
              return <button key={position} type="button" aria-label={`Keep the ${FOCUS_NAMES[row][column]} in view`} aria-pressed={selected} onClick={() => update(`${parent}.focus`, position)} className={`h-9 border ${selected ? 'border-primary bg-primary' : 'border-mist bg-white hover:bg-primary-50'}`} />
            }))}
          </div>
        </div>
      )}
      {wordsKey && value && <div className="mt-3"><TextField path={`${parent}.${wordsKey}`} label="What is in the photo?" /><p className="field-hint">Read aloud to blind visitors and used by Google.</p></div>}
      <PhotoLibrary open={open} onClose={() => setOpen(false)} current={value} onPick={(photo) => choose(photo.url)} />
    </div>
  )
}

function IconField({ path, label }) {
  const { content, update } = useEditor()
  const ref = useFocusTarget(path)
  const [open, setOpen] = useState(false)
  const value = getAt(content, path)
  const Current = ICONS[value] || ICONS.pill
  return (
    <div>
      <span className="label">{label}</span>
      <button ref={ref} type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="btn btn-secondary btn-sm"><Current size={20} aria-hidden="true" /> Change icon</button>
      {open && (
        <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1 border border-mist bg-cream p-2">
          {Object.entries(ICONS).map(([name, Item]) => (
            <button key={name} type="button" aria-label={`Icon: ${name}`} aria-pressed={name === value} onClick={() => { update(path, name); setOpen(false) }} className={`flex h-11 items-center justify-center ${name === value ? 'bg-primary text-white' : 'bg-white text-primary hover:bg-primary-100'}`}>
              <Item size={20} aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function PersonField({ path, label }) {
  const { content, update } = useEditor()
  const id = useId()
  const ref = useFocusTarget(path)
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <select ref={ref} id={id} className="select" value={getAt(content, path)} onChange={(event) => update(path, event.target.value)}>
        <option value="">Nobody in particular</option>
        {content.experts.profiles.items.filter((person) => person.slug).map((person) => <option key={person.slug} value={person.slug}>{person.name}</option>)}
      </select>
    </div>
  )
}

/** One question of a form: its words, the example inside the box and the help under it. */
function QuestionField({ path }) {
  const { content } = useEditor()
  const value = getAt(content, path)
  return (
    <fieldset className="min-w-0 border-l-2 border-mist pl-4">
      <legend className="sr-only">{fieldLabel(path)}</legend>
      <div className="grid grid-cols-1 gap-3">
        {Object.keys(value).map((key) => <Field key={key} path={`${path}.${key}`} />)}
      </div>
    </fieldset>
  )
}

/** Words that visitors only see now and then, folded until someone opens them. */
function FoldedGroup({ path, label }) {
  const { focus } = useEditor()
  const inside = Boolean(focus?.path?.startsWith(`${path}.`))
  const [open, setOpen] = useState(inside)
  useEffect(() => { if (inside) setOpen(true) }, [focus, inside])
  return (
    <section className="border border-mist bg-white">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm font-semibold text-ink hover:bg-primary-50 hover:text-primary">
        {label} <ChevronDown size={17} aria-hidden="true" className={`shrink-0 text-slate transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="grid grid-cols-1 gap-6 border-t border-mist p-4"><FieldGroup path={path} /></div>}
    </section>
  )
}

// -------------------------------------------------------------------- choices

function PickedField({ path, label, choices, picker: Picker }) {
  const { content, update } = useEditor()
  const ref = useFocusTarget(path)
  return <Picker ref={ref} label={label} choices={choices} value={getAt(content, path)} onChoose={(value) => update(path, value)} />
}

function HoursField({ path }) {
  const { content, update, problems } = useEditor()
  const ref = useFocusTarget(path)
  const person = path.slice(0, path.lastIndexOf('.'))
  return <BookingHours ref={ref} person={getAt(content, person)} problem={problems.find((item) => item.path === path)} onChange={(changes) => update(person, { ...getAt(content, person), ...changes })} />
}

const gradient = ({ a, b, c }) => `linear-gradient(135deg, ${a}, ${b} 58%, ${c})`

function ChoiceField({ path, label, choices }) {
  const { content, update } = useEditor()
  const id = useId()
  const ref = useFocusTarget(path)
  const value = getAt(content, path)
  const names = Object.entries(choices)
  // Times and numbers go from small to large, not in the order of the code.
  if (names.some(([key]) => /^\d+$/.test(key))) names.sort(([a], [b]) => (Number(a) || Infinity) - (Number(b) || Infinity))
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <select ref={ref} id={id} className="select" value={value in choices ? value : ''} onChange={(event) => update(path, event.target.value)}>
        {!(value in choices) && <option value="" disabled>Choose one</option>}
        {names.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
      </select>
    </div>
  )
}

/** Sets of colours to pick by eye. The first one is the design's own. */
function ColoursField({ path, label, choices }) {
  const { content, update } = useEditor()
  const ref = useFocusTarget(path)
  const value = getAt(content, path)
  const { design } = promptLook(getAt(content, path.slice(0, path.lastIndexOf('.'))))
  return (
    <div>
      <span className="label">{label}</span>
      <div ref={ref} tabIndex={-1} role="group" aria-label={label} className="grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-1.5">
        {Object.entries(choices).map(([key, name]) => {
          const colours = PALETTES[key || DESIGNS[design].colours]
          return (
            <button key={key} type="button" title={name} aria-label={name} aria-pressed={key === value} onClick={() => update(path, key)} className={`h-11 border-2 border-white ${key === value ? 'outline-3 outline-primary' : 'hover:outline-2 hover:outline-primary-300'}`} style={{ background: `linear-gradient(${colours.hi}, ${colours.hi}) bottom / 100% 25% no-repeat, ${gradient(colours)}` }} />
          )
        })}
      </div>
      <p className="field-hint">{content.look?.cardsFollow === false ? (choices[value] || choices['']) : `Not shown while the cards wear the website’s colours (Colours, at the bottom). Kept for when you switch that off.`}</p>
    </div>
  )
}

// ---------------------------------------------------------------------- lists

// Long lists where the order matters: each card shows its place.
const ARRANGED = new Set(['popups.prompts.items'])

const swap = (list, i, j) => {
  const next = [...list]
  ;[next[i], next[j]] = [next[j], next[i]]
  return next
}

function RowTools({ index, count, name, onMove, onCopy, onRemove }) {
  const tool = 'inline-flex h-11 w-10 items-center justify-center text-slate hover:bg-primary-50 hover:text-primary disabled:opacity-30 disabled:hover:bg-transparent'
  return (
    <div className="flex shrink-0">
      <button type="button" className={tool} disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move ${name} up`}><ArrowUp size={16} aria-hidden="true" /></button>
      <button type="button" className={tool} disabled={index === count - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move ${name} down`}><ArrowDown size={16} aria-hidden="true" /></button>
      {onCopy && <button type="button" className={tool} onClick={() => onCopy(index)} aria-label={`Copy ${name}`}><Copy size={16} aria-hidden="true" /></button>}
      <button type="button" className={`${tool} hover:!bg-danger-light hover:!text-danger`} onClick={() => onRemove(index)} aria-label={`Remove ${name}`}><Trash2 size={16} aria-hidden="true" /></button>
    </div>
  )
}

function TextRow({ path, name, tools }) {
  const { content, update } = useEditor()
  const ref = useFocusTarget(path)
  return (
    <li className="flex items-start gap-1">
      <TextBox ref={ref} aria-label={name} value={getAt(content, path)} onChange={(event) => update(path, event.target.value, { typing: true })} className="min-w-0 flex-1" />
      {tools}
    </li>
  )
}

/** Puts a card in another place of the list. */
function PlaceSelect({ index, count, name, onPlace }) {
  return (
    <select aria-label={`Place of ${name}`} title="Place in the order" className="select ml-2 !w-19 shrink-0" value={index} onChange={(event) => onPlace(index, Number(event.target.value))}>
      {Array.from({ length: count }, (_, i) => <option key={i} value={i}>{i + 1}</option>)}
    </select>
  )
}

function ItemCard({ path, name, open, onToggle, tools, place }) {
  const { content } = useEditor()
  const item = getAt(content, path)
  const photo = itemPhoto(item)
  const Glyph = !('image' in item) && ICONS[item.icon]
  const look = fieldChoices(`${path}.design`) && promptLook(item, cardColours(content.look))
  return (
    <li className={`border bg-white ${open ? 'border-primary shadow-card' : 'border-mist'}`}>
      <div className="flex items-center">
        {place}
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-3 p-2 text-left hover:bg-primary-50">
          {'image' in item && (photo ? <img src={thumbnail(photo)} alt="" className="h-12 w-16 shrink-0 bg-ice object-cover object-top" /> : <span className="flex h-12 w-16 shrink-0 items-center justify-center bg-ice text-slate"><ImageOff size={17} aria-hidden="true" /></span>)}
          {look && <span aria-hidden="true" className="h-11 w-11 shrink-0" style={{ background: gradient(look.palette) }} />}
          {Glyph && <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-ice text-primary"><Glyph size={19} aria-hidden="true" /></span>}
          <span className={`${look ? 'line-clamp-3' : 'line-clamp-2'} min-w-0 flex-1 py-1 text-sm font-semibold text-ink`}>{itemTitle(item) || name}{item.visible === false && <span className="ml-2 font-normal text-slate">(hidden)</span>}{look && <span className="block text-xs font-normal text-slate">{DESIGNS[look.design].name}</span>}</span>
          <ChevronDown size={17} aria-hidden="true" className={`shrink-0 text-slate transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>
      {open && (
        <>
          <div className="grid grid-cols-1 gap-5 border-t border-mist p-4"><FieldGroup path={path} /></div>
          <div className="flex justify-end border-t border-mist bg-cream">{tools}</div>
        </>
      )}
    </li>
  )
}

function ListField({ path, label }) {
  const { content, update, focus, onItem, onOpened } = useEditor()
  const list = getAt(content, path)
  const shape = listItemShape(path)
  const cards = isObject(shape)
  const focused = focus?.path?.startsWith(`${path}.`) ? Number(focus.path.slice(path.length + 1).split('.')[0]) : null
  const [openItem, setOpenItem] = useState(focused)
  useEffect(() => { if (focused !== null) setOpenItem(focused) }, [focus, focused])

  // The preview shows the entry that is open.
  useEffect(() => { onItem?.(openItem === null ? null : `${path}.${openItem}`) }, [onItem, path, openItem])

  const toggle = (index) => {
    const next = openItem === index ? null : index
    setOpenItem(next)
    onOpened?.(next === null ? '' : `${path}.${next}`)
  }
  const move = (from, to) => { update(path, swap(list, from, to)); setOpenItem((open) => (open === from ? to : open === to ? from : open)) }
  const place = (from, to) => { update(path, list.toSpliced(from, 1).toSpliced(to, 0, list[from])); setOpenItem(null) }
  const remove = (index) => { update(path, list.filter((_, i) => i !== index)); setOpenItem(null) }
  const copy = (index) => {
    const item = cards && 'slug' in list[index] ? { ...list[index], slug: '' } : list[index]
    update(path, list.toSpliced(index + 1, 0, item))
    setOpenItem(index + 1)
  }
  const add = () => {
    update(path, [...list, cards && 'visible' in shape ? { ...shape, visible: true } : shape])
    setOpenItem(list.length)
  }
  const full = list.length >= MAX_ITEMS
  return (
    <div>
      <span className="label">{label} <span className="font-normal text-slate">({list.length})</span></span>
      <ul className="grid gap-2">
        {list.map((item, i) => {
          const name = itemTitle(item) || `number ${i + 1}`
          const tools = <RowTools index={i} count={list.length} name={name} onMove={move} onCopy={cards && !full ? copy : undefined} onRemove={remove} />
          return cards
            ? <ItemCard key={i} path={`${path}.${i}`} name="New, not filled in yet" open={openItem === i} onToggle={() => toggle(i)} tools={tools} place={ARRANGED.has(path) && <PlaceSelect index={i} count={list.length} name={name} onPlace={place} />} />
            : <TextRow key={i} path={`${path}.${i}`} name={`${label}, number ${i + 1}`} tools={tools} />
        })}
      </ul>
      {!full && <button type="button" onClick={add} className="btn btn-secondary btn-sm mt-2 w-full !border-dashed"><Plus size={16} aria-hidden="true" /> Add another</button>}
    </div>
  )
}

// ---------------------------------------------------------------------- forms

/** The right control for the value at `path`. The preview shows the one that is being used. */
export function Field({ path }) {
  return <div data-field={path}><Control path={path} /></div>
}

function Control({ path }) {
  const { content } = useEditor()
  const key = keyOf(path)
  const value = getAt(content, path)
  const label = fieldLabel(path)
  if (Array.isArray(value)) return <ListField path={path} label={label} />
  if (typeof value === 'boolean') return <Toggle path={path} label={label} />
  const choices = fieldChoices(path)
  if (choices && key === 'tone') return <PickedField path={path} label={label} choices={choices} picker={TonePicker} />
  if (choices && /^art2?$/.test(key)) return <PickedField path={path} label={label} choices={choices} picker={DrawingPicker} />
  if (choices && key === 'colours') return <ColoursField path={path} label={label} choices={choices} />
  if (choices) return <ChoiceField path={path} label={label} choices={choices} />
  if (isButton(value)) return <ButtonField path={path} label={label} />
  if (isQuestion(value)) return <QuestionField path={path} />
  if (isObject(value) && isFolded(path)) return <FoldedGroup path={path} label={label} />
  if (isObject(value)) {
    return (
      <fieldset className="min-w-0 border border-mist bg-white p-4">
        <legend className="px-1 text-[0.8125rem] font-semibold text-slate">{label}</legend>
        <div className="grid grid-cols-1 gap-5"><FieldGroup path={path} /></div>
      </fieldset>
    )
  }
  if (PHOTO_KEYS.has(key)) return <PhotoField path={path} label={label} />
  if (key === 'icon') return <IconField path={path} label={label} />
  if (key === 'bookingDays') return <HoursField path={path} />
  if (key === 'specialist' || key === 'person') return <PersonField path={path} label={label} />
  if (key === 'to') return <LinkTarget path={path} />
  return <TextField path={path} label={label} />
}

/** Every field of the object at `path`, in the order it appears on the page. */
export function FieldGroup({ path }) {
  const editor = useEditor()
  const value = getAt(editor.content, path)
  if (path === 'look') return <ColourProfiles editor={editor} />
  const withPhoto = new Set(Object.keys(value).filter((key) => PHOTO_KEYS.has(key)).flatMap((key) => PHOTO_DETAILS[key]))
  const shown = Object.keys(value).filter((key) => !isHiddenField(`${path}.${key}`) && !withPhoto.has(key) && !WITH_DAYS.has(key))
  const look = shown.filter((key) => isLookField(`${path}.${key}`))
  const words = shown.filter((key) => !look.includes(key))
  return (
    <>
      {words.map((key) => <Field key={key} path={`${path}.${key}`} />)}
      {look.length > 0 && words.length > 0 && !/\.\d+$/.test(path) && <h2 className="mt-3 border-t border-ink/15 pt-5 text-lg font-semibold text-ink">Drawing and background</h2>}
      {look.map((key) => <Field key={key} path={`${path}.${key}`} />)}
    </>
  )
}
