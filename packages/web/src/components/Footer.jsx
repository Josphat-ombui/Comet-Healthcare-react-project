import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin, ArrowUpRight } from 'lucide-react'
import { useContent } from '../context/ContentContext.jsx'
import { contactHref, DEFAULT_GLOBAL } from '../lib/site.js'
import { footerCompanyLinks, footerExploreLinks, ROUTES } from '../lib/navigation.js'
import { FacebookIcon, XIcon, LinkedInIcon } from './SocialIcons'
import Logo from './Logo.jsx'

const socials = [
  { label: 'Facebook', node: <FacebookIcon size={16} />, href: 'https://www.facebook.com/comethealthcare' },
  { label: 'X (Twitter)', node: <XIcon size={16} />, href: 'https://www.x.com/comethealthcare' },
  { label: 'LinkedIn', node: <LinkedInIcon size={16} />, href: 'https://www.linkedin.com/comethealthcare' },
]

export default function Footer() {
  const { site } = useContent()
  const global = { ...DEFAULT_GLOBAL, ...(site?.global || {}) }
  return (
    <footer className="relative isolate overflow-hidden bg-ice text-ink">
      {/* Light ambient field */}

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link to={ROUTES.home} className="inline-flex items-center gap-3" aria-label="Comet Healthcare home">
              <Logo markClassName="h-12 w-12" />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate">
              A trusted pharmaceutical manufacturer and scientific partner, delivering affordable, reliable medicines and expert guidance across Kenya and East Africa.
            </p>
            <div className="mt-6 flex gap-2.5">
              {socials.map(({ label, node, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={`Follow Comet Healthcare on ${label}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/10 bg-white text-primary transition-all duration-200 hover:bg-primary hover:text-white"
                >
                  {node}
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold text-primary">Company</h2>
            <ul className="mt-3">
              {footerCompanyLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="flex min-h-11 items-center text-sm font-medium text-slate transition-colors hover:text-primary hover:underline lg:min-h-9">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold text-primary">Explore</h2>
            <ul className="mt-3">
              {footerExploreLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="flex min-h-11 items-center text-sm font-medium text-slate transition-colors hover:text-primary hover:underline lg:min-h-9">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-4">
            <h2 className="text-xs font-bold text-primary">Get in touch</h2>
            <ul className="mt-5 space-y-4 text-sm text-slate">
              <li className="flex items-start gap-3">
                <MapPin size={17} className="mt-0.5 shrink-0 text-primary-strong" aria-hidden="true" />
                <span>{global.address}</span>
              </li>
              <li>
                <a href={contactHref(global.phone)} className="flex items-center gap-3 font-medium transition-colors hover:text-primary">
                  <Phone size={17} className="shrink-0 text-primary-strong" aria-hidden="true" />
                  {global.phone}
                </a>
              </li>
              <li>
                <a href={contactHref(global.email, 'mailto')} className="flex items-center gap-3 break-all font-medium transition-colors hover:text-primary">
                  <Mail size={17} className="shrink-0 text-primary-strong" aria-hidden="true" />
                  {global.email}
                </a>
              </li>
            </ul>

            <Link
              to={ROUTES.contact}
              className="group mt-6 inline-flex items-center gap-2 border border-primary/20 bg-white px-5 py-2.5 text-sm font-bold text-primary transition-all duration-200 hover:bg-primary hover:text-white"
            >
              Start a conversation
              <ArrowUpRight size={16} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-primary/10 pt-6 text-xs text-slate sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {global.brand} Ltd. All rights reserved.</p>
          <p className="flex flex-wrap items-center gap-4">
            <span className="font-semibold text-primary">PPB Certified · GMP Compliant</span>
            <span className="h-3 w-px bg-primary/15" aria-hidden="true" />
            <span>{global.poBox}</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
