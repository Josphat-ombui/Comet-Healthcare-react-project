import { useEffect, useRef } from 'react'
import { Contact, FileText, History, Images, KeyRound, LayoutGrid, Menu, MessageCircle, Palette, PanelBottom, Search, UsersRound, X } from 'lucide-react'
import { PAGES, SHARED } from './places.js'

export const PLACE_ICONS = { global: Contact, people: UsersRound, look: Palette, menu: Menu, footer: PanelBottom, popups: MessageCircle, search: Search, account: KeyRound }

function Item({ icon: Glyph, label, current, changed, onClick }) {
  return (
    <li>
      <button type="button" aria-current={current ? 'page' : undefined} onClick={onClick} className={`flex min-h-11 w-full items-center gap-3 border-l-4 px-4 py-1.5 text-left text-sm ${current ? 'border-primary bg-primary-50 font-semibold text-primary' : 'border-transparent text-ink hover:bg-primary-50 hover:text-primary'}`}>
        <Glyph size={17} aria-hidden="true" className="shrink-0" />
        <span className="min-w-0 flex-1">{label}</span>
        {changed && <span className="h-2 w-2 shrink-0 bg-warning" title="Not published yet"><span className="sr-only">Not published yet</span></span>}
      </button>
    </li>
  )
}

function Group({ title, children }) {
  return (
    <section className="border-t border-mist py-3 first:border-0">
      {title && <h2 className="px-5 pb-1 pt-1 text-sm font-semibold text-slate">{title}</h2>}
      <ul>{children}</ul>
    </section>
  )
}

/** Every page and shared part of the website, always in the same place. */
export default function SideMenu({ placeId, changed, onOpen, onPhotos, onHistory }) {
  const item = (place, Glyph) => <Item key={place.id} icon={Glyph} label={place.label} current={place.id === placeId} changed={changed.has(place.label)} onClick={() => onOpen(place.id)} />
  return (
    <nav aria-label="Parts of the website">
      <Group>
        <Item icon={LayoutGrid} label="Overview" current={!placeId} onClick={() => onOpen()} />
        <Item icon={Images} label="Photos" onClick={onPhotos} />
        <Item icon={History} label="Earlier versions" onClick={onHistory} />
      </Group>
      <Group title="Pages">{PAGES.map((place) => item(place, FileText))}</Group>
      <Group title="On every page">{SHARED.map((place) => item(place, PLACE_ICONS[place.id]))}</Group>
    </nav>
  )
}

/** The same menu on a small screen, over the page. */
export function MenuDrawer({ open, onClose, children }) {
  const panel = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const before = document.activeElement
    panel.current?.focus()
    const onKey = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      before?.focus?.()
    }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-primary-deeper/55" onClick={onClose} aria-hidden="true" />
      <div ref={panel} role="dialog" aria-modal="true" aria-label="Menu" tabIndex={-1} className="absolute inset-y-0 left-0 w-72 max-w-[88vw] overflow-y-auto bg-white shadow-pop outline-none">
        <div className="flex justify-end border-b border-mist"><button type="button" onClick={onClose} aria-label="Close menu" className="inline-flex h-14 w-14 items-center justify-center text-slate hover:bg-primary-50 hover:text-primary"><X size={21} aria-hidden="true" /></button></div>
        {children}
      </div>
    </div>
  )
}
