import { useMemo, useState } from 'react'
import { ArrowRight, Contact, History, Images, Menu, MessageCircle, Palette, PanelBottom, Search, UsersRound, X } from 'lucide-react'
import { getAt } from '../../../content/model.js'
import { thumbnail } from '../../../lib/media.js'
import { findWords } from './changes.js'
import { describePath, PAGES, SHARED } from './places.js'

const ICONS = { global: Contact, people: UsersRound, look: Palette, menu: Menu, footer: PanelBottom, popups: MessageCircle }
const MAX_RESULTS = 30

function Changed() {
  return <span className="shrink-0 bg-warning-light px-2 py-1 text-xs font-semibold text-warning">Not published</span>
}

function Found({ value, term }) {
  const at = value.toLowerCase().indexOf(term)
  const start = Math.max(0, at - 50)
  return (
    <span className="mt-1 block text-ink">
      {start > 0 && '…'}{value.slice(start, at)}
      <mark className="bg-primary-100 text-primary-deeper">{value.slice(at, at + term.length)}</mark>
      {value.slice(at + term.length, at + term.length + 80)}{value.length > at + term.length + 80 && '…'}
    </span>
  )
}

function QuickCard({ icon: Glyph, label, desc, changed, onClick }) {
  return (
    <button type="button" onClick={onClick} className="card card-hover group flex items-start gap-4 p-5 text-left">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-ice text-primary transition-colors group-hover:bg-primary group-hover:text-white"><Glyph size={20} aria-hidden="true" /></span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-2 font-heading font-semibold text-ink">{label}{changed && <Changed />}</span>
        <span className="mt-1 block text-sm leading-relaxed text-slate">{desc}</span>
      </span>
    </button>
  )
}

/** The first screen: one card for every page and everything shared between pages. */
export default function Dashboard({ content, changedPlaces, firstName, onOpen, onPath, onPhotos, onHistory }) {
  const [term, setTerm] = useState('')
  const words = term.trim().toLowerCase()
  const results = useMemo(() => findWords(content, words), [content, words])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <h1 className="font-heading text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{firstName ? `Hello ${firstName}, what` : 'What'} would you like to change?</h1>
      <p className="mt-3 max-w-2xl text-slate">Open a page, then click the words or photo you want to change. Visitors see nothing until you press Publish.</p>

      <div className="relative mt-7 max-w-2xl">
        <Search size={19} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
        <input className="input !py-4 !pl-12 !pr-12 shadow-card" aria-label="Find any words on your website" placeholder="Find any words on your website" value={term} onChange={(event) => setTerm(event.target.value)} />
        {term && <button type="button" onClick={() => setTerm('')} aria-label="Clear search" className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center text-slate hover:text-ink"><X size={18} aria-hidden="true" /></button>}
      </div>

      {words.length >= 2 ? (
        <section aria-live="polite" className="mt-8">
          <h2 className="font-heading text-lg font-semibold text-ink">{results.length ? `Found in ${results.length} ${results.length === 1 ? 'place' : 'places'}` : `“${term}” is not on your website.`}</h2>
          <ul className="mt-4 grid gap-3">
            {results.slice(0, MAX_RESULTS).map(({ path, value }) => {
              const { place, section, field } = describePath(path)
              return (
                <li key={path}>
                  <button type="button" onClick={() => onPath(path)} className="card card-hover group flex w-full items-center gap-4 p-4 text-left text-sm">
                    <span className="min-w-0 flex-1">
                      <span className="font-semibold text-primary">{[place, section, field].filter(Boolean).join(' › ')}</span>
                      <Found value={value} term={words} />
                    </span>
                    <ArrowRight size={17} aria-hidden="true" className="shrink-0 text-primary" />
                  </button>
                </li>
              )
            })}
          </ul>
          {results.length > MAX_RESULTS && <p className="mt-4 text-sm text-slate">Showing the first {MAX_RESULTS}. Type more words to narrow it down.</p>}
        </section>
      ) : (
        <>
          <section className="mt-10" aria-labelledby="everywhere">
            <h2 id="everywhere" className="font-heading text-lg font-semibold text-ink">On every page</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SHARED.map((place) => <QuickCard key={place.id} icon={ICONS[place.id]} label={place.label} desc={place.desc} changed={changedPlaces.has(place.label)} onClick={() => onOpen(place.id)} />)}
              <QuickCard icon={Images} label="Photos" desc="Upload new photos or delete ones you no longer use" onClick={onPhotos} />
              <QuickCard icon={History} label="Earlier versions" desc="See what was published and go back if you need to" onClick={onHistory} />
            </div>
          </section>

          <section className="mt-12" aria-labelledby="pages">
            <h2 id="pages" className="font-heading text-lg font-semibold text-ink">Pages</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {PAGES.map((page) => {
                const photo = getAt(content, page.image) || content[page.id].hero.slides?.[0]?.image
                return (
                  <button key={page.id} type="button" onClick={() => onOpen(page.id)} className="card card-hover group flex flex-col overflow-hidden text-left">
                    <span className="block aspect-video w-full overflow-hidden bg-primary-100">
                      {photo && <img src={thumbnail(photo)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                    </span>
                    <span className="flex flex-1 flex-col p-5">
                      <span className="flex items-start justify-between gap-2 font-heading text-lg font-semibold text-ink group-hover:text-primary">{page.label}{changedPlaces.has(page.label) && <Changed />}</span>
                      <span className="mt-1 text-sm leading-relaxed text-slate">{page.desc}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
