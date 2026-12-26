import { useEffect, useId, useRef, useState } from 'react'
import { AlertTriangle, ArrowLeft, Check, Copy, PenLine, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { baseOf, BASES, COLOURS, colourOf, hardToRead, isColour, MAX_PROFILES, NEW_PROFILE, profileTokens, readableColour, standardColour } from '../../../content/colours.js'
import { useToast } from '../../../context/ToastContext.jsx'
import { THEMES, themeName } from '../../../lib/theme.js'

const PATH = 'look.profiles'

const swatchesOf = (profile) => ['dark', 'main', 'accent'].map((key) => colourOf(profile, key))

const newName = (name, profiles) => {
  const taken = new Set(profiles.map((profile) => profile.name))
  let next = name
  for (let n = 2; taken.has(next); n += 1) next = `${name} ${n}`
  return next
}

/** Whether the pop-up cards wear the website's colours too. */
function CardsFollow({ on, onChange }) {
  return (
    <div className="mt-6 border-t border-mist pt-4">
      <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex min-h-11 w-full items-center justify-between gap-4 text-left">
        <span className="text-sm font-semibold text-ink">Pop-up cards wear these colours too</span>
        <span aria-hidden="true" className={`relative h-7 w-12 shrink-0 transition-colors ${on ? 'bg-primary' : 'bg-slate/50'}`}>
          <span className={`absolute top-1 h-5 w-5 bg-white transition-all ${on ? 'left-6' : 'left-1'}`} />
        </span>
      </button>
      <p className="field-hint">{on ? 'Every pop-up card takes the colours chosen above. Switch off to give each card its own colours again.' : 'Each card keeps the colours chosen for it under Popups.'}</p>
    </div>
  )
}

/** One set in the list. Pressing it puts it on the website, once published. */
function SetCard({ name, desc, swatches, chosen, warning, onChoose, children }) {
  return (
    <li className={`border-2 bg-white ${chosen ? 'border-primary' : 'border-mist'}`}>
      <button type="button" aria-pressed={chosen} onClick={onChoose} className="group block w-full text-left">
        <span aria-hidden="true" className="flex h-14">
          {swatches.map((colour, i) => <span key={i} className="flex-1" style={{ background: colour }} />)}
        </span>
        <span className="flex items-center justify-between gap-3 p-3">
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-ink group-hover:text-primary">{name}</span>
            <span className="block text-sm text-slate">{desc}</span>
            {warning && <span className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-warning"><AlertTriangle size={15} aria-hidden="true" className="shrink-0" /> Some words are hard to read</span>}
          </span>
          {chosen && <Check size={20} aria-hidden="true" className="shrink-0 text-primary" />}
        </span>
      </button>
      <div className="flex flex-wrap divide-x divide-mist border-t border-mist">{children}</div>
    </li>
  )
}

function Tool({ icon: Glyph, danger, children, ...rest }) {
  return (
    <button type="button" className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 px-2 text-xs font-semibold text-slate disabled:opacity-35 ${danger ? 'hover:bg-danger-light hover:text-danger' : 'hover:bg-primary-50 hover:text-primary'}`} {...rest}>
      <Glyph size={14} aria-hidden="true" /> {children}
    </button>
  )
}

/** A small picture of the colours together, for phones, where the preview is on another screen. */
function Sample({ profile }) {
  const c = Object.fromEntries(COLOURS.map(({ key }) => [key, colourOf(profile, key)]))
  const highlight = profileTokens(profile).highlight || BASES[baseOf(profile)].highlight
  return (
    <div aria-hidden="true" className="sticky top-0 z-10 -mx-4 grid grid-cols-2 border-y border-mist text-xs font-semibold shadow-card sm:-mx-5 lg:hidden">
      <div className="p-3" style={{ background: c.dark, color: '#FFFFFF' }}>
        <span style={{ color: c.accent }}>Highlight</span>
        <span className="block text-sm">Dark panel</span>
        <span className="mt-1.5 inline-block px-2 py-1" style={{ background: highlight, color: c.dark }}>Button</span>
      </div>
      <div className="p-3" style={{ background: c.page, color: c.slate }}>
        <span style={{ color: c.main }}>Link</span>
        <span className="block text-sm" style={{ color: c.ink }}>Heading</span>
        <span className="mt-1.5 inline-block px-2 py-1" style={{ background: c.main, color: '#FFFFFF' }}>Button</span>
      </div>
    </div>
  )
}

function ColourRow({ profile, path, colour: { key, name, desc, auto }, warning, focused, update }) {
  const id = useId()
  const picker = useRef(null)
  const value = colourOf(profile, key)
  const standard = standardColour(profile, key)
  const changed = value !== standard
  const [typed, setTyped] = useState(null)
  useEffect(() => { if (focused) picker.current?.focus() }, [focused])

  // A colour that was put back follows the standard again.
  const set = (next) => update(`${path}.${key}`, next.toUpperCase() === standard ? '' : next.toUpperCase(), { typing: true })
  const type = (text) => {
    setTyped(text)
    const code = `#${text.trim().replace(/^#/, '')}`
    if (isColour(code)) set(code)
  }
  return (
    <li className="border border-mist bg-white p-3">
      <div className="flex flex-wrap items-center gap-3">
        <input ref={picker} id={id} type="color" aria-label={name} value={value.toLowerCase()} onChange={(event) => set(event.target.value)} aria-describedby={`${id}-desc`} className="h-12 w-14 shrink-0 cursor-pointer border border-mist bg-white p-1" />
        <label htmlFor={id} className="min-w-0 flex-1 basis-32 cursor-pointer">
          <span className="block text-sm font-semibold text-ink">{name}</span>
          <span id={`${id}-desc`} className="block text-xs leading-snug text-slate">{desc}</span>
        </label>
        <input
          aria-label={`Colour code of ${name}`}
          className="input !w-25 shrink-0 !px-2 !py-2 text-center uppercase"
          maxLength={9}
          spellCheck={false}
          autoComplete="off"
          value={typed ?? value}
          aria-invalid={typed !== null && !isColour(`#${typed.trim().replace(/^#/, '')}`) ? true : undefined}
          onChange={(event) => type(event.target.value)}
          onBlur={() => setTyped(null)}
        />
      </div>
      {changed && (
        <button type="button" onClick={() => update(`${path}.${key}`, '')} aria-label={`Reset ${name}`} className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-deeper">
          <RotateCcw size={14} aria-hidden="true" /> Reset
          <span aria-hidden="true" className="h-4 w-4 border border-mist" style={{ background: standard }} />
        </button>
      )}
      {!changed && auto && profile.main && <p className="mt-2 text-xs text-slate">Follows your main colour.</p>}
      {warning && (
        <div role="status" className="mt-2 border-l-4 border-warning bg-warning-light px-3 py-2 text-sm text-ink">
          <p>{warning}</p>
          <button type="button" onClick={() => set(readableColour(profile, key))} aria-label={`Make ${name} readable`} className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-2">
            <span aria-hidden="true" className="h-5 w-5 border border-mist" style={{ background: readableColour(profile, key) }} /> Use a readable one
          </button>
        </div>
      )}
    </li>
  )
}

function ProfileForm({ profile, index, live, focusKey, problems, update, onUse, onBack }) {
  const id = useId()
  const path = `${PATH}.${index}`
  const warnings = hardToRead(profile)
  const problem = problems.find((item) => item.path === `${path}.name`)
  const base = baseOf(profile)
  const plain = COLOURS.every(({ key }) => !profile[key])
  return (
    <div className="grid grid-cols-1 gap-4">
      <button type="button" onClick={onBack} className="-ml-2 inline-flex min-h-11 items-center gap-2 justify-self-start px-2 text-sm font-semibold text-primary hover:text-primary-deeper"><ArrowLeft size={17} aria-hidden="true" /> All colour profiles</button>
      <div>
        <label htmlFor={id} className="label">Name</label>
        <input id={id} className="input" maxLength={60} value={profile.name} onChange={(event) => update(`${path}.name`, event.target.value, { typing: true })} aria-invalid={problem ? true : undefined} />
        {problem && <p className="field-error">{problem.message}</p>}
      </div>
      {live
        ? <p className="flex gap-2 text-sm font-semibold text-ink"><Check size={18} aria-hidden="true" className="shrink-0 text-primary" /> Chosen for the website. Visitors see changes after you publish.</p>
        : (
          <div className="grid gap-2">
            <p className="text-sm text-slate">Only the preview shows these colours so far.</p>
            <button type="button" onClick={onUse} className="btn btn-primary btn-md">Use on the website</button>
          </div>
        )}
      <Sample profile={profile} />
      <ul className="grid grid-cols-1 gap-2">
        {COLOURS.map((colour) => <ColourRow key={colour.key} profile={profile} path={path} colour={colour} warning={warnings[colour.key]} focused={focusKey === colour.key} update={update} />)}
      </ul>
      <button type="button" disabled={plain} onClick={() => update(path, { ...NEW_PROFILE, id: profile.id, name: profile.name, base })} className="btn btn-outline btn-md"><RotateCcw size={16} aria-hidden="true" /> Reset all to {THEMES[base].name}</button>
    </div>
  )
}

/** The website's sets of colours: the built-in ones, and the administrator's own to make and change. */
export default function ColourProfiles({ editor: { content, update, focus, problems, tryTheme } }) {
  const { push } = useToast()
  const { look } = content
  const { theme, profiles } = look
  const [, focusIndex, focusKey] = focus?.path?.match(/^look\.profiles\.(\d+)\.(\w+)$/) || []
  const [openId, setOpenId] = useState(() => profiles[focusIndex]?.id ?? null)
  const index = profiles.findIndex((profile) => profile.id === openId)
  const full = profiles.length >= MAX_PROFILES

  useEffect(() => { if (focusIndex) setOpenId(profiles[focusIndex]?.id ?? null) }, [focus]) // eslint-disable-line react-hooks/exhaustive-deps

  // The preview shows the profile that is open, even when the website uses another one.
  const shown = index >= 0 ? openId : null
  useEffect(() => {
    tryTheme?.(shown)
    return () => tryTheme?.(null)
  }, [shown, tryTheme])

  const add = (start, name) => {
    const id = `own-${Date.now().toString(36)}`
    update(PATH, [...profiles, { ...NEW_PROFILE, ...start, id, name: newName(name, profiles) }])
    setOpenId(id)
  }
  const remove = (profile) => {
    const inUse = profile.id === theme
    update('look', { ...look, theme: inUse ? baseOf(profile) : theme, profiles: profiles.filter((item) => item !== profile) })
    push(`“${profile.name}” deleted${inUse ? `, and ${THEMES[baseOf(profile)].name} chosen instead` : ''}. Press Undo to get it back.`, 'info')
  }

  if (index >= 0) {
    return <ProfileForm key={openId} profile={profiles[index]} index={index} live={theme === openId} focusKey={Number(focusIndex) === index ? focusKey : null} problems={problems} update={update} onUse={() => update('look.theme', openId)} onBack={() => setOpenId(null)} />
  }
  const current = themeName(look, theme)
  return (
    <div>
      <button type="button" disabled={full} onClick={() => add(Object.hasOwn(THEMES, theme) ? { base: theme } : profiles.find((profile) => profile.id === theme), 'My colours')} className="btn btn-primary btn-md w-full"><Plus size={17} aria-hidden="true" /> New colour profile</button>
      <p className="field-hint">{full ? `You have ${MAX_PROFILES} profiles, the most there can be. Delete one to make another.` : `Starts as a copy of ${current}. Then change any colour you like.`}</p>
      <ul aria-label="Colours of the website" className="mt-5 grid grid-cols-1 gap-3">
        {Object.entries(THEMES).map(([id, { name, desc, swatches }]) => (
          <SetCard key={id} name={name} desc={desc} swatches={swatches} chosen={id === theme} onChoose={() => update('look.theme', id)}>
            <Tool icon={Copy} disabled={full} onClick={() => add({ base: id }, `${name} copy`)} aria-label={`Copy ${name} and change it`}>Copy and change</Tool>
          </SetCard>
        ))}
        {profiles.map((profile) => (
          <SetCard key={profile.id} name={profile.name || 'No name yet'} desc="Your own colours" swatches={swatchesOf(profile)} chosen={profile.id === theme} warning={Object.keys(hardToRead(profile)).length > 0} onChoose={() => update('look.theme', profile.id)}>
            <Tool icon={PenLine} onClick={() => setOpenId(profile.id)} aria-label={`Change ${profile.name}`}>Change</Tool>
            <Tool icon={Copy} disabled={full} onClick={() => add(profile, `${profile.name} copy`)} aria-label={`Copy ${profile.name}`}>Copy</Tool>
            <Tool icon={Trash2} danger onClick={() => remove(profile)} aria-label={`Delete ${profile.name}`}>Delete</Tool>
          </SetCard>
        ))}
      </ul>
      <CardsFollow on={look.cardsFollow !== false} onChange={(on) => update('look.cardsFollow', on)} />
    </div>
  )
}
