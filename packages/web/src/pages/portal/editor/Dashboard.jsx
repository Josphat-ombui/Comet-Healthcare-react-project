import { useMemo, useState } from 'react'
import { ArrowRight, ChevronRight, Search, X } from 'lucide-react'
import { getAt } from '../../../content/model.js'
import { thumbnail } from '../../../lib/media.js'
import { findWords } from './changes.js'
import { describePath, PAGES, SHARED } from './places.js'
import { PLACE_ICONS } from './SideMenu.jsx'

const MAX_RESULTS = 30

const Changed = () => <span className="text-sm font-semibold text-warning">Not published yet</span>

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

/** The first screen: search, what waits to be published, every page by its photo, and the shared parts. */
export default function Dashboard({ content, groups, firstName, onOpen, onPath, onPublish }) {
  const [term, setTerm] = useState('')
  const words = term.trim().toLowerCase()
  const results = useMemo(() => findWords(content, words), [content, words])
  const changed = useMemo(() => new Map(groups.map((group) => [group.place, group.items.length])), [groups])
  const total = groups.reduce((sum, group) => sum + group.items.length, 0)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <h1 className="max-w-3xl text-[2rem] font-semibold leading-[1.08] text-ink sm:text-5xl">{firstName ? `Hello ${firstName}, what` : 'What'} would you like to change?</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate">Open a page and click any words or photo in it. Visitors see nothing until you press Publish.</p>

      <div className="relative mt-7 max-w-2xl">
        <Search size={19} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
        <input className="input !border-ink/40 !py-4 !pl-12 !pr-12" aria-label="Find any words on your website" placeholder="Find any words on your website" value={term} onChange={(event) => setTerm(event.target.value)} />
        {term && <button type="button" onClick={() => setTerm('')} aria-label="Clear search" className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center text-slate hover:text-ink"><X size={18} aria-hidden="true" /></button>}
      </div>

      {words.length >= 2 ? (
        <section aria-live="polite" className="mt-10">
          <h2 className="text-2xl font-semibold text-ink">{results.length ? `Found in ${results.length} ${results.length === 1 ? 'place' : 'places'}` : `“${term}” is not on your website.`}</h2>
          <ul className="mt-4 divide-y divide-mist border-y border-mist">
            {results.slice(0, MAX_RESULTS).map(({ path, value }) => {
              const { place, section, field } = describePath(path)
              return (
                <li key={path}>
                  <button type="button" onClick={() => onPath(path)} className="group flex w-full items-center gap-4 py-4 text-left text-sm">
                    <span className="min-w-0 flex-1">
                      <span className="font-semibold text-primary group-hover:underline underline-offset-4">{[place, section, field].filter(Boolean).join(' › ')}</span>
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
          {total > 0 && (
            <section aria-labelledby="waiting" className="mt-10 bg-ice p-5 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-6">
              <div>
                <h2 id="waiting" className="text-xl font-semibold text-ink">{total === 1 ? '1 change is' : `${total} changes are`} waiting to be published</h2>
                <p className="mt-1 text-slate">{groups.map((group) => group.place).join(', ')}</p>
              </div>
              <button type="button" onClick={onPublish} className="btn btn-primary btn-lg mt-4 shrink-0 sm:mt-0">Look them over <ArrowRight size={17} aria-hidden="true" /></button>
            </section>
          )}

          <section className="mt-12" aria-labelledby="pages">
            <h2 id="pages" className="text-2xl font-semibold text-ink sm:text-3xl">Pages</h2>
            <ul className="mt-6 grid gap-x-6 gap-y-8 min-[26rem]:grid-cols-2 lg:grid-cols-3">
              {PAGES.map((page) => {
                const photo = getAt(content, page.image) || content[page.id].hero.slides?.[0]?.image
                return (
                  <li key={page.id}>
                    <button type="button" onClick={() => onOpen(page.id)} className="group block w-full text-left">
                      <span className="block aspect-[3/2] w-full overflow-hidden bg-ice-dark">
                        {photo && <img src={thumbnail(photo)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />}
                      </span>
                      <span className="mt-3 block text-lg font-semibold leading-tight text-ink group-hover:text-primary">{page.label}</span>
                      <span className="mt-0.5 block text-[0.9375rem] leading-snug text-slate">{page.desc}</span>
                      {changed.has(page.label) && <Changed />}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="mt-16" aria-labelledby="everywhere">
            <h2 id="everywhere" className="text-2xl font-semibold text-ink sm:text-3xl">On every page</h2>
            <ul className="mt-5 grid gap-x-10 border-t border-ink/20 lg:grid-cols-2">
              {SHARED.map((place) => {
                const Glyph = PLACE_ICONS[place.id]
                return (
                  <li key={place.id} className="border-b border-mist">
                    <button type="button" onClick={() => onOpen(place.id)} className="group flex w-full items-center gap-4 py-4 text-left">
                      <Glyph size={22} aria-hidden="true" className="shrink-0 text-primary" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg font-semibold leading-tight text-ink group-hover:text-primary">{place.label}</span>
                        <span className="mt-0.5 block text-[0.9375rem] leading-snug text-slate">{place.desc}</span>
                        {changed.has(place.label) && <Changed />}
                      </span>
                      <ChevronRight size={19} aria-hidden="true" className="shrink-0 text-primary" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        </>
      )}
    </div>
  )
}
