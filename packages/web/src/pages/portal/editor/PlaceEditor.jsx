import { useEffect, useMemo, useRef } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronRight, Lock, RotateCcw } from 'lucide-react'
import { orderSections } from '../../../components/PageSections.jsx'
import { getAt, sameContent } from '../../../content/model.js'
import { thumbnail } from '../../../lib/media.js'
import { FieldGroup } from './Fields.jsx'
import { sectionPhoto, sectionPreview } from './places.js'

/** On for visitors, or off. */
function ShownSwitch({ section, hidden, onToggle, words = false }) {
  return (
    <button type="button" aria-pressed={!hidden} onClick={onToggle} aria-label={`${hidden ? 'Show' : 'Hide'} ${section.label}`} className="inline-flex min-h-11 items-center gap-2.5 px-2 text-sm font-semibold text-ink hover:text-primary">
      <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 transition-colors ${hidden ? 'bg-slate/40' : 'bg-primary'}`}>
        <span className={`absolute top-1 h-4 w-4 bg-white transition-all ${hidden ? 'left-1' : 'left-6'}`} />
      </span>
      {words ? (hidden ? 'Hidden from visitors' : 'Shown to visitors') : hidden ? 'Hidden' : 'Shown'}
    </button>
  )
}

function SectionRow({ section, content, changed, hidden, first, last, onOpen, onToggle, onMove }) {
  const photo = sectionPhoto(content, section)
  const tool = 'inline-flex h-11 w-11 items-center justify-center text-slate hover:bg-primary-50 hover:text-primary disabled:opacity-30 disabled:hover:bg-transparent'
  return (
    <li className="border-t border-mist py-1 last:border-b">
      <button type="button" onClick={onOpen} className="group flex w-full items-center gap-4 px-1 pb-1 pt-3 text-left">
        {photo && <img src={thumbnail(photo)} alt="" loading="lazy" className={`h-16 w-24 shrink-0 bg-ice object-cover ${hidden ? 'opacity-40 grayscale' : ''}`} />}
        <span className="min-w-0 flex-1">
          <span className={`text-[1.0625rem] font-semibold leading-tight group-hover:text-primary ${hidden ? 'text-slate' : 'text-ink'}`}>{section.label}</span>
          <span className="mt-0.5 line-clamp-2 block text-sm leading-snug text-slate">{sectionPreview(content, section)}</span>
          {changed && <span className="mt-1 block text-xs font-semibold text-warning">Not published yet</span>}
        </span>
        <ChevronRight size={19} aria-hidden="true" className="shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
      </button>
      {onMove && (
        <div className="flex items-center">
          {section.fixed
            ? <span className="inline-flex min-h-11 items-center gap-2 px-2 text-sm text-slate"><Lock size={14} aria-hidden="true" /> Always shown</span>
            : <ShownSwitch section={section} hidden={hidden} onToggle={onToggle} />}
          <span className="flex-1" />
          <button type="button" className={tool} disabled={first} onClick={() => onMove(-1)} aria-label={`Move ${section.label} up`} title="Move up"><ArrowUp size={17} aria-hidden="true" /></button>
          <button type="button" className={tool} disabled={last} onClick={() => onMove(1)} aria-label={`Move ${section.label} down`} title="Move down"><ArrowDown size={17} aria-hidden="true" /></button>
        </div>
      )}
    </li>
  )
}

/** The form side of the editor: a page's sections, or the words and photos of one section. */
export default function PlaceEditor({ place, section, content, published, update, onOpenSection, onBack }) {
  const top = useRef(null)
  useEffect(() => { top.current?.scrollIntoView({ block: 'start' }) }, [place.id, section?.id])

  const only = place.sections.length === 1
  const layout = content.layout[place.id]
  const blocks = place.sections.filter((item) => !item.extra)
  const extras = place.sections.filter((item) => item.extra)
  const [topBlock, ...rest] = blocks
  const ordered = orderSections(rest.map((item) => item.id), layout?.order || []).map((id) => rest.find((item) => item.id === id))
  const all = [topBlock, ...ordered, ...extras].filter(Boolean)
  const changed = useMemo(() => new Set(place.sections.filter((item) => !sameContent(getAt(content, item.path), getAt(published, item.path))).map((item) => item.id)), [place, content, published])

  const move = (index, step) => {
    const ids = ordered.map((item) => item.id)
    ;[ids[index], ids[index + step]] = [ids[index + step], ids[index]]
    update(`layout.${place.id}.order`, ids)
  }
  const isHidden = (item) => !item.fixed && !item.extra && layout.hidden.includes(item.id)
  const toggle = (id) => update(`layout.${place.id}.hidden`, layout.hidden.includes(id) ? layout.hidden.filter((item) => item !== id) : [...layout.hidden, id])

  const at = section ? all.indexOf(section) : -1
  const near = [all[at - 1], all[at + 1]]
  const crumb = 'inline-flex min-h-11 items-center font-semibold text-primary hover:underline underline-offset-4'

  return (
    <div ref={top} className="scroll-mt-4 px-4 pb-24 pt-2 sm:px-6">
      <nav aria-label="Where you are" className="flex flex-wrap items-center gap-x-1.5 text-sm">
        <button type="button" onClick={() => onBack(true)} className={crumb}>Website</button>
        {section && !only && <><ChevronRight size={15} aria-hidden="true" className="text-slate" /><button type="button" onClick={() => onBack()} className={crumb}>{place.label}</button></>}
      </nav>
      <h1 className="text-[1.75rem] font-semibold leading-tight text-ink">{section ? section.label : place.label}</h1>

      {section ? (
        <>
          {(section.shared || section.help) && <p className="mt-2 text-sm leading-relaxed text-slate">{section.shared || section.help}</p>}
          {!section.extra && !section.fixed && (
            <div className="-ml-2 mt-2"><ShownSwitch section={section} hidden={isHidden(section)} onToggle={() => toggle(section.id)} words /></div>
          )}
          {changed.has(section.id) && (
            <button type="button" onClick={() => update(section.path, getAt(published, section.path))} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline">
              <RotateCcw size={15} aria-hidden="true" /> Put back what visitors see now
            </button>
          )}
          <div className="mt-5 grid grid-cols-1 gap-6 border-t border-ink/15 pt-6"><FieldGroup key={section.path} path={section.path} /></div>
          {!only && (
            <div className="mt-10 grid grid-cols-2 gap-4 border-t border-ink/15 pt-4 text-sm">
              {near.map((item, i) => (item ? (
                <button key={item.id} type="button" onClick={() => onOpenSection(item.id)} className={`group flex min-h-11 items-center gap-2 font-semibold text-ink hover:text-primary ${i ? 'justify-end text-right' : 'text-left'}`}>
                  {i === 0 && <ArrowLeft size={16} aria-hidden="true" className="shrink-0 text-primary" />}
                  <span><span className="block text-xs font-normal text-slate">{i ? 'Next part' : 'Previous part'}</span>{item.label}</span>
                  {i === 1 && <ArrowRight size={16} aria-hidden="true" className="shrink-0 text-primary" />}
                </button>
              ) : <span key={i} />))}
            </div>
          )}
        </>
      ) : (
        <>
          <p className="mt-2 text-sm leading-relaxed text-slate">{blocks.length ? 'Choose the part you want to change, or click it in the preview.' : place.desc}</p>
          <ul className="mt-5">
            {topBlock && <SectionRow section={topBlock} content={content} changed={changed.has(topBlock.id)} onOpen={() => onOpenSection(topBlock.id)} />}
            {ordered.map((item, i) => (
              <SectionRow
                key={item.id}
                section={item}
                content={content}
                changed={changed.has(item.id)}
                hidden={isHidden(item)}
                first={i === 0}
                last={i === ordered.length - 1}
                onOpen={() => onOpenSection(item.id)}
                onToggle={() => toggle(item.id)}
                onMove={(step) => move(i, step)}
              />
            ))}
            {extras.map((item) => <SectionRow key={item.id} section={item} content={content} changed={changed.has(item.id)} onOpen={() => onOpenSection(item.id)} />)}
          </ul>
        </>
      )}
    </div>
  )
}
