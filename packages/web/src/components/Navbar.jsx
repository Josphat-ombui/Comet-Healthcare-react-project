import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Menu, X, Phone, Mail, ChevronDown, CalendarDays, ShieldAlert, UserCircle2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useContent } from '../context/ContentContext.jsx'
import { contactHref } from '../lib/site.js'
import { isActivePath, ROUTES } from '../lib/navigation.js'
import { IS_PREVIEW } from '../lib/preview.js'
import { Link } from './ui/SmartLink.jsx'
import Button from './ui/Button.jsx'
import Logo from './Logo.jsx'

function initials(name) {
  return name
    ? `${name.split(' ').slice(0, 2).map((p) => p[0] || '').join('')}`.toUpperCase()
    : 'C'
}

const linkClass = (active) =>
  `menu-link relative flex h-full items-center px-3 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors ${
    active ? 'text-primary' : 'text-ink hover:text-primary'
  }`

function AboutMenu({ link, pages, active, pathname }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const buttonRef = useRef(null)

  useEffect(() => setOpen(false), [pathname])

  return (
    <div
      ref={rootRef}
      className="relative flex h-full"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      onBlur={(e) => !rootRef.current?.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        setOpen(false)
        buttonRef.current?.focus()
      }}
    >
      <Link to={link.to} aria-current={pathname === link.to ? 'page' : undefined} className={`${linkClass(active)} pr-1`}>
        {link.label}
      </Link>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="about-menu"
        aria-label={`Show ${link.label} pages`}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-8 items-center justify-center ${active ? 'text-primary' : 'text-ink hover:text-primary'}`}
      >
        <ChevronDown size={16} aria-hidden="true" className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      <ul id="about-menu" hidden={!open} className="absolute left-0 top-full w-80 animate-pop rounded-3xl rounded-tl-lg bg-primary-deeper glow-deep p-2.5 shadow-pop">
        {pages.map((child, i) => (
          <li key={i}>
            <Link
              to={child.to}
              onClick={() => setOpen(false)}
              aria-current={pathname === child.to ? 'page' : undefined}
              className={`block rounded-2xl px-4 py-3 text-white transition-[background-color,padding] duration-300 hover:bg-white/12 hover:pl-5 ${pathname === child.to ? 'bg-white/12 inset-ring inset-ring-azure/60' : ''}`}
            >
              <span className="block text-[0.9375rem] font-semibold">{child.label}</span>
              <span className="mt-0.5 block text-sm text-white/75">{child.desc}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const toggleRef = useRef(null)
  const { user } = useAuth()
  const { site } = useContent()
  const { global, menu } = site
  const { pathname } = useLocation()
  const links = menu.links.filter((link) => link.label)
  // The About link opens the list of pages about the company.
  const isAboutMenu = (link) => link.to === ROUTES.about && menu.aboutLinks.length > 0
  const isAboutActive = isActivePath(pathname, ROUTES.about) || menu.aboutLinks.some((link) => isActivePath(pathname, link.to))
  const portalPath = user?.role === 'ADMIN' ? '/portal/admin' : '/portal'

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  // The open mobile menu scrolls on its own; keep the page behind it still.
  useEffect(() => {
    if (!isOpen) return undefined
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setIsOpen(false)
      toggleRef.current?.focus()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen])

  // `contents` keeps the sticky menu attached to the page, not to the wrapper.
  return (
    <div className="contents" data-edit={IS_PREVIEW ? 'menu' : undefined}>
      <div className="hidden bg-primary-deeper text-sm text-white md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <a href={contactHref(global.phone)} className="tap flex items-center gap-2 hover:underline">
              <Phone size={14} aria-hidden="true" /> {global.phone}
            </a>
            <a href={contactHref(global.email, 'mailto')} className="tap flex items-center gap-2 hover:underline">
              <Mail size={14} aria-hidden="true" /> {global.email}
            </a>
          </div>
          <div className="flex items-center gap-6">
            <span className="hidden text-white/85 lg:block">{global.hours}</span>
            <Link cta={menu.report} className="tap flex items-center gap-2 font-semibold hover:underline">
              <ShieldAlert size={14} aria-hidden="true" /> {menu.report.label}
            </Link>
          </div>
        </div>
      </div>

      <nav className="sticky top-0 z-50 border-b border-mist/70 bg-white/92 backdrop-blur-lg backdrop-saturate-150" aria-label="Main navigation">
        <div className="mx-auto flex h-(--nav-h) max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex min-h-11 shrink-0 items-center" aria-label={`${global.brand} home`}>
            <Logo markClassName="h-[min(3rem,13.5vw)] lg:h-[3.75rem] low:h-10" wordsClassName="max-[19rem]:hidden" />
          </Link>

          <div className="hidden h-full items-center xl:flex">
            {links.map((link, i) => (isAboutMenu(link) ? (
              <AboutMenu key={i} link={link} pages={menu.aboutLinks} active={isAboutActive} pathname={pathname} />
            ) : (
              <Link
                key={i}
                to={link.to}
                className={linkClass(isActivePath(pathname, link.to))}
                aria-current={isActivePath(pathname, link.to) ? 'page' : undefined}
              >
                {link.label}
              </Link>
            )))}
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <Link to={portalPath} className="hidden min-h-11 items-center gap-2.5 px-2 text-sm font-semibold text-ink hover:text-primary lg:flex" aria-label="Open your portal">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">{initials(user.firstName)}</span>
                <span className="max-w-24 truncate">{user.firstName}</span>
              </Link>
            ) : (
              <Link to="/login" className="hidden min-h-11 items-center gap-2 whitespace-nowrap px-2 text-sm font-semibold text-ink hover:text-primary lg:inline-flex">
                <UserCircle2 size={18} aria-hidden="true" /> {menu.signInLabel}
              </Link>
            )}
            <span className="hidden whitespace-nowrap sm:block">
              <Button cta={menu.button}>
                <CalendarDays size={16} aria-hidden="true" /> {menu.button.label}
              </Button>
            </span>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-primary-50 xl:hidden"
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
            >
              {isOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {isOpen && (
          <div id="mobile-menu" className="animate-fade-in-up absolute inset-x-0 top-full max-h-[calc(100dvh-var(--nav-h))] overflow-y-auto overscroll-contain rounded-b-3xl border-t border-mist bg-white shadow-pop xl:hidden">
            <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6">
              <ul className="gap-x-10 sm:columns-2">
                {links.map((link, i) => {
                  const active = isActivePath(pathname, link.to)
                  return (
                    <li key={i} className="break-inside-avoid border-b border-mist">
                      <Link
                        to={link.to}
                        onClick={() => setIsOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={`flex min-h-12 items-center text-base font-semibold ${active ? 'text-primary' : 'text-ink'}`}
                      >
                        {link.label}
                      </Link>
                      {isAboutMenu(link) && (
                        <ul className="mb-3 grid gap-x-6 border-l-2 border-primary-200 pl-4 sm:grid-cols-2">
                          {menu.aboutLinks.map((child, c) => (
                            <li key={c}>
                              <Link
                                to={child.to}
                                onClick={() => setIsOpen(false)}
                                aria-current={pathname === child.to ? 'page' : undefined}
                                className={`flex min-h-11 items-center text-[0.9375rem] ${pathname === child.to ? 'font-semibold text-primary' : 'text-slate'}`}
                              >
                                {child.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  )
                })}
              </ul>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Button cta={menu.button} block>
                  <CalendarDays size={16} aria-hidden="true" /> {menu.button.label}
                </Button>
                <Button to={user ? portalPath : '/login'} variant="outline" block>
                  <UserCircle2 size={16} aria-hidden="true" /> {user ? menu.portalLabel : menu.signInLabel}
                </Button>
              </div>
              <Link cta={menu.report} onClick={() => setIsOpen(false)} className="mt-4 flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-primary md:hidden">
                <ShieldAlert size={16} aria-hidden="true" /> {menu.report.label}
              </Link>
              <a href={contactHref(global.phone)} className="flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-primary md:hidden">
                <Phone size={16} aria-hidden="true" /> {global.phone}
              </a>
            </div>
          </div>
        )}
        <div className="scroll-progress" aria-hidden="true" />
      </nav>
    </div>
  )
}
