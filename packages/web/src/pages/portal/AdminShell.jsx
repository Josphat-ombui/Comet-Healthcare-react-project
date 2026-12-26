import { useState } from 'react'
import { ExternalLink, LogOut, Menu } from 'lucide-react'
import { MenuDrawer } from './editor/SideMenu.jsx'

const line = 'flex min-h-12 w-full items-center gap-3 border-l-4 px-4 text-left text-[0.9375rem]'

function MenuItem({ icon: Glyph, label, count, current, onClick }) {
  return (
    <li>
      <button type="button" aria-current={current ? 'page' : undefined} onClick={onClick} className={`${line} ${current ? 'border-primary bg-primary-50 font-semibold text-primary' : 'border-transparent text-ink hover:bg-primary-50 hover:text-primary'}`}>
        <Glyph size={18} aria-hidden="true" className="shrink-0" />
        <span className="min-w-0 flex-1">{label}</span>
        {count > 0 && <span className="min-w-6 bg-primary px-1.5 py-0.5 text-center text-xs font-semibold text-white">{count}<span className="sr-only"> new</span></span>}
      </button>
    </li>
  )
}

/** The frame of the admin area: one menu that stays in place, in the colours of the website. */
export default function AdminShell({ items, current, onPick, user, onLogout, wide, children }) {
  const [open, setOpen] = useState(false)
  const pick = (id) => { setOpen(false); onPick(id) }
  const menu = (
    <nav aria-label="Admin sections">
      <ul className="py-3">{items.map((item) => <MenuItem key={item.id} {...item} current={item.id === current} onClick={() => pick(item.id)} />)}</ul>
      <ul className="border-t border-mist py-3">
        <li><a href="/" target="_blank" rel="noopener noreferrer" className={`${line} border-transparent text-ink hover:bg-primary-50 hover:text-primary`}><ExternalLink size={18} aria-hidden="true" className="shrink-0" /> See your website</a></li>
        <li><button type="button" onClick={onLogout} className={`${line} border-transparent text-ink hover:bg-primary-50 hover:text-primary`}><LogOut size={18} aria-hidden="true" className="shrink-0" /> Sign out</button></li>
      </ul>
    </nav>
  )
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <header className="on-dark sticky top-0 z-40 flex h-14 shrink-0 items-center gap-1 bg-primary-deeper px-1.5 text-white sm:px-3">
        <button type="button" onClick={() => setOpen(true)} aria-label="Menu" className="inline-flex h-11 w-11 shrink-0 items-center justify-center hover:bg-white/15 lg:hidden"><Menu size={21} aria-hidden="true" /></button>
        <p className="min-w-0 flex-1 truncate px-2 font-semibold">Comet dashboard</p>
        <p className="truncate px-2 text-sm text-white/85 max-sm:hidden">{[user.firstName, user.lastName].filter(Boolean).join(' ')}</p>
      </header>
      <div className="flex min-w-0 flex-1">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 self-start overflow-y-auto border-r border-mist lg:block">{menu}</aside>
        <div className={`mx-auto min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10 ${wide ? 'max-w-[90rem]' : 'max-w-6xl'}`}>{children}</div>
      </div>
      <MenuDrawer open={open} onClose={() => setOpen(false)}>{menu}</MenuDrawer>
    </div>
  )
}
