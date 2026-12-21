import { useEffect, useRef } from 'react'
import { ArrowDown, ArrowLeft, ArrowUp, ChevronRight, Eye, EyeOff, Info, Lock } from 'lucide-react'
import { orderSections } from '../../../components/PageSections.jsx'
import { thumbnail } from '../../../lib/media.js'
import { FieldGroup } from './Fields.jsx'
import { sectionPhoto, sectionPreview } from './places.js'

function SectionCard({ section, content, hidden, first, last, onOpen, onToggle, onMove }) {
  const photo = sectionPhoto(content, section)
  const movable = !section.extra && onMove
  const tool = 'inline-flex h-10 flex-1 items-center justify-center gap-1.5 text-xs font-semibold text-slate hover:bg-primary-50 hover:text-primary disabled:opacity-35 disabled:hover:bg-transparent'
  return (
    <li className={`card overflow-hidden ${hidden ? 'bg-cream' : ''}`}>
      <button type="button" onClick={onOpen} className="group flex w-full items-center gap-4 p-3 text-left">
        {photo && <img src={thumbnail(photo)} alt="" loading="lazy" className={`h-16 w-20 shrink-0 bg-ice object-cover ${hidden ? 'opacity-40 grayscale' : ''}`} />}
        <span className={`min-w-0 flex-1 py-1 ${photo ? '' : 'pl-2'}`}>
          <span className="font-heading font-semibold text-ink group-hover:text-primary">{section.label}</span>
          <span className="mt-0.5 line-clamp-2 block text-sm leading-snug text-slate">{hidden ? 'Hidden from visitors' : sectionPreview(content, section)}</span>
        </span>
        <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-primary" />
      </button>
      {movable && (
        <div className="flex divide-x divide-mist border-t border-mist">
          <button type="button" className={tool} disabled={first} onClick={() => onMove(-1)} aria-label={`Move ${section.label} up`}><ArrowUp size={14} aria-hidden="true" /> Up</button>
          <button type="button" className={tool} disabled={last} onClick={() => onMove(1)} aria-label={`Move ${section.label} down`}><ArrowDown size={14} aria-hidden="true" /> Down</button>
          {section.fixed
            ? <span className={`${tool} !text-slate/60 hover:!bg-transparent`}><Lock size={13} aria-hidden="true" /> Always shown</span>
            : <button type="button" className={tool} aria-pressed={hidden} onClick={onToggle} aria-label={`${hidden ? 'Show' : 'Hide'} ${section.label}`}>{hidden ? <><Eye size={14} aria-hidden="true" /> Show</> : <><EyeOff size={14} aria-hidden="true" /> Hide</>}</button>}
        </div>
      )}
    </li>
  )
}

/** Left side of the editor: a page's sections, or the form of one section. */
export default function PlaceEditor({ place, section, content, update, onOpenSection, onBack }) {
  const top = useRef(null)
  useEffect(() => { top.current?.scrollIntoView({ block: 'start' }) }, [place.id, section?.id])

  const only = place.sections.length === 1
  const layout = content.layout[place.id]
  const blocks = place.sections.filter((item) => !item.extra)
  const [topBlock, ...rest] = blocks
  const ordered = orderSections(rest.map((item) => item.id), layout?.order || []).map((id) => rest.find((item) => item.id === id))
  const move = (index, step) => {
    const ids = ordered.map((item) => item.id)
    ;[ids[index], ids[index + step]] = [ids[index + step], ids[index]]
    update(`layout.${place.id}.order`, ids)
  }
  const toggle = (id) => update(`layout.${place.id}.hidden`, layout.hidden.includes(id) ? layout.hidden.filter((item) => item !== id) : [...layout.hidden, id])

  return (
    <div ref={top} className="scroll-mt-4 p-4 sm:p-5">
      <button type="button" onClick={onBack} className="-ml-2 inline-flex min-h-11 items-center gap-2 px-2 text-sm font-semibold text-primary hover:text-primary-deeper">
        <ArrowLeft size={17} aria-hidden="true" /> {section && !only ? place.label : 'All pages'}
      </button>
      <h1 className="mt-1 font-heading text-2xl font-semibold text-ink">{section ? section.label : place.label}</h1>

      {section ? (
        <>
          {(section.shared || section.help) && (
            <p className="mt-3 flex gap-2.5 bg-ice p-3 text-sm leading-relaxed text-slate"><Info size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" /> {section.shared || section.help}</p>
          )}
          <div className="mt-5 grid grid-cols-1 gap-5 pb-24"><FieldGroup key={section.path} path={section.path} /></div>
        </>
      ) : (
        <>
          <p className="mt-1 text-sm text-slate">{blocks.length ? 'Choose the part you want to change.' : place.desc}</p>
          <ul className="mt-5 grid grid-cols-1 gap-3 pb-24">
            {topBlock && <SectionCard section={topBlock} content={content} onOpen={() => onOpenSection(topBlock.id)} />}
            {ordered.map((item, i) => (
              <SectionCard
                key={item.id}
                section={item}
                content={content}
                hidden={!item.fixed && layout.hidden.includes(item.id)}
                first={i === 0}
                last={i === ordered.length - 1}
                onOpen={() => onOpenSection(item.id)}
                onToggle={() => toggle(item.id)}
                onMove={(step) => move(i, step)}
              />
            ))}
            {place.sections.filter((item) => item.extra).map((item) => <SectionCard key={item.id} section={item} content={content} onOpen={() => onOpenSection(item.id)} />)}
          </ul>
        </>
      )}
    </div>
  )
}
