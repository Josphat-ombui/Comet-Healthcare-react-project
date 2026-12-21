import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Phone, Mail, ChevronDown, CalendarDays, UserCircle2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useContent } from '../context/ContentContext.jsx'
import { contactHref, DEFAULT_GLOBAL } from '../lib/site.js'
import { primaryNav, isActivePath, isAboutActive } from '../lib/navigation.js'
import Button from './ui/Button.jsx'
import Logo from './Logo.jsx'

function initials(name) {
  return name
    ? `${name.split(' ').slice(0, 2).map((p) => p[0] || '').join('')}`.toUpperCase()
    : 'C'
}

const linkClass = (active) =>
  `flex h-full items-center border-b-4 border-t-4 border-t-transparent px-3 text-[15px] font-semibold transition-colors 2xl:px-4 ${
    active ? 'border-b-primary text-primary' : 'border-b-transparent text-ink hover:border-b-primary-200 hover:text-primary'
  }`

function AboutMenu({ link, active, pathname }) {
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
      <Link to={link.path} aria-current={pathname === link.path ? 'page' : undefined} className={`${linkClass(active)} pr-1 2xl:pr-1`}>
        {link.name}
      </Link>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="about-menu"
        aria-label="Show About pages"
        onClick={() => setOpen((v) => !v)}
        className={`flex w-8 items-center justify-center ${active ? 'text-primary' : 'text-ink hover:text-primary'}`}
      >
        <ChevronDown size={16} aria-hidden="true" className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      <ul id="about-menu" hidden={!open} className="absolute left-0 top-full w-72 bg-primary-deeper py-3 shadow-pop">
        {link.children.map((child) => (
          <li key={child.path}>
            <Link
              to={child.path}
              onClick={() => setOpen(false)}
              aria-current={pathname === child.path ? 'page' : undefined}
              className={`block border-l-4 px-5 py-3 text-white transition-colors hover:bg-white/10 ${pathname === child.path ? 'border-azure' : 'border-transparent'}`}
            >
              <span className="block text-[15px] font-semibold">{child.name}</span>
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
  const global = { ...DEFAULT_GLOBAL, ...(site?.global || {}) }
  const { pathname } = useLocation()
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

  return (
    <>
      <div className="hidden bg-primary-deeper text-sm text-white md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <a href={contactHref(global.phone)} className="flex items-center gap-2 hover:underline">
              <Phone size={14} aria-hidden="true" /> {global.phone}
            </a>
            <a href={contactHref(global.email, 'mailto')} className="flex items-center gap-2 hover:underline">
              <Mail size={14} aria-hidden="true" /> {global.email}
            </a>
          </div>
          <span className="hidden text-white/85 lg:block">{global.hours}</span>
        </div>
      </div>

      <nav className="sticky top-0 z-50 border-b border-mist bg-white" aria-label="Main navigation">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[5.25rem] lg:px-8">
          <Link to="/" className="flex shrink-0 items-center" aria-label="Comet Healthcare home">
            <Logo markClassName="h-11 w-11 lg:h-12 lg:w-12" />
          </Link>

          <div className="hidden h-full items-center xl:flex">
            {primaryNav.map((link) => (link.children ? (
              <AboutMenu key={link.name} link={link} active={isAboutActive(pathname)} pathname={pathname} />
            ) : (
              <Link
                key={link.name}
                to={link.path}
                className={linkClass(isActivePath(pathname, link))}
                aria-current={isActivePath(pathname, link) ? 'page' : undefined}
              >
                {link.name}
              </Link>
            )))}
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <Link to={portalPath} className="hidden min-h-11 items-center gap-2.5 px-2 text-sm font-semibold text-ink hover:text-primary lg:flex" aria-label="Open your portal">
                <span className="flex h-8 w-8 items-center justify-center bg-primary text-xs font-bold text-white">{initials(user.firstName)}</span>
                <span className="max-w-24 truncate">{user.firstName}</span>
              </Link>
            ) : (
              <Link to="/login" className="hidden min-h-11 items-center gap-2 px-2 text-sm font-semibold text-ink hover:text-primary lg:inline-flex">
                <UserCircle2 size={18} aria-hidden="true" /> Sign in
              </Link>
            )}
            <span className="hidden sm:block">
              <Button to="/book">
                <CalendarDays size={16} aria-hidden="true" /> Book a Consultation
              </Button>
            </span>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              className="flex h-11 w-11 items-center justify-center text-ink hover:bg-primary-50 xl:hidden"
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
            >
              {isOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {isOpen && (
          <div id="mobile-menu" className="animate-fade-in-up absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain border-t border-mist bg-white shadow-pop lg:max-h-[calc(100dvh-5.25rem)] xl:hidden">
            <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6">
              <ul className="divide-y divide-mist">
                {primaryNav.map((link) => {
                  const active = isActivePath(pathname, link)
                  return (
                    <li key={link.name}>
                      <Link
                        to={link.path}
                        onClick={() => setIsOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={`flex min-h-12 items-center text-base font-semibold ${active ? 'text-primary' : 'text-ink'}`}
                      >
                        {link.name}
                      </Link>
                      {link.children && (
                        <ul className="mb-3 grid gap-x-6 border-l-4 border-primary-100 pl-4 sm:grid-cols-2">
                          {link.children.map((child) => (
                            <li key={child.path}>
                              <Link
                                to={child.path}
                                onClick={() => setIsOpen(false)}
                                aria-current={pathname === child.path ? 'page' : undefined}
                                className={`flex min-h-11 items-center text-[15px] ${pathname === child.path ? 'font-semibold text-primary' : 'text-slate'}`}
                              >
                                {child.name}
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
                <Button to="/book" block>
                  <CalendarDays size={16} aria-hidden="true" /> Book a Consultation
                </Button>
                <Button to={user ? portalPath : '/login'} variant="outline" block>
                  <UserCircle2 size={16} aria-hidden="true" /> {user ? 'My Portal' : 'Sign in'}
                </Button>
              </div>
              <a href={contactHref(global.phone)} className="mt-4 flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-primary md:hidden">
                <Phone size={16} aria-hidden="true" /> {global.phone}
              </a>
            </div>
          </div>
        )}
      </nav>
    </>
  )
}
