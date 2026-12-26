import { Link } from './ui/SmartLink.jsx'
import { Phone, Mail, MapPin, ArrowUpRight } from 'lucide-react'
import { useContent } from '../context/ContentContext.jsx'
import { contactHref } from '../lib/site.js'
import { ROUTES } from '../lib/navigation.js'
import { IS_PREVIEW } from '../lib/preview.js'
import { FacebookIcon, XIcon, LinkedInIcon } from './SocialIcons'
import Logo from './Logo.jsx'
import SceneArt from './SceneArt.jsx'
import { Stagger, StaggerItem } from './home/motion.jsx'

const socials = [
  { key: 'facebook', label: 'Facebook', node: <FacebookIcon size={16} /> },
  { key: 'x', label: 'X (Twitter)', node: <XIcon size={16} /> },
  { key: 'linkedin', label: 'LinkedIn', node: <LinkedInIcon size={16} /> },
]

export default function Footer() {
  const { global, footer } = useContent().site
  return (
    <footer data-edit={IS_PREVIEW ? 'footer' : undefined} className="relative isolate overflow-hidden bg-ice text-ink">
      <div className="mx-auto max-w-7xl px-4 pb-6 pt-16 sm:px-6 lg:px-8 lg:pb-8 lg:pt-24">
        <Stagger className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <StaggerItem className="col-span-2 md:col-span-1 lg:col-span-4">
            <Link to={ROUTES.home} className="inline-flex max-w-full items-center gap-3" aria-label={`${global.brand} home`}>
              <Logo markClassName="h-16" />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate">
              {footer.about}
            </p>
            <div className="mt-6 flex gap-2.5">
              {socials.filter(({ key }) => global.socials[key]).map(({ key, label, node }) => (
                <a
                  key={key}
                  href={global.socials[key]}
                  aria-label={`Follow ${global.brand} on ${label}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/10 bg-white text-primary shadow-soft transition-all duration-300 hover:-translate-y-1 hover:bg-primary hover:text-white"
                >
                  {node}
                </a>
              ))}
            </div>
          </StaggerItem>

          {/* Links */}
          <StaggerItem className="lg:col-span-2">
            <h2 className="text-xs font-bold text-primary">{footer.companyTitle}</h2>
            <ul className="mt-3">
              {footer.companyLinks.map((link, i) => (
                <li key={i}>
                  <Link cta={link} className="flex min-h-11 items-center text-sm font-medium text-slate transition-colors hover:text-primary hover:underline motion-safe:transition-[color,translate] motion-safe:hover:translate-x-1 lg:pointer-fine:min-h-9">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </StaggerItem>

          <StaggerItem className="lg:col-span-2">
            <h2 className="text-xs font-bold text-primary">{footer.exploreTitle}</h2>
            <ul className="mt-3">
              {footer.exploreLinks.map((link, i) => (
                <li key={i}>
                  <Link cta={link} className="flex min-h-11 items-center text-sm font-medium text-slate transition-colors hover:text-primary hover:underline motion-safe:transition-[color,translate] motion-safe:hover:translate-x-1 lg:pointer-fine:min-h-9">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </StaggerItem>

          {/* Contact */}
          <StaggerItem className="col-span-2 md:col-span-1 lg:col-span-4">
            <h2 className="text-xs font-bold text-primary">{footer.contactTitle}</h2>
            <ul className="mt-5 space-y-6 text-sm text-slate">
              <li className="flex items-start gap-3">
                <MapPin size={17} className="mt-0.5 shrink-0 text-primary-strong" aria-hidden="true" />
                <span>{global.address}</span>
              </li>
              <li>
                <a href={contactHref(global.phone)} className="tap flex items-center gap-3 font-medium transition-colors hover:text-primary">
                  <Phone size={17} className="shrink-0 text-primary-strong" aria-hidden="true" />
                  {global.phone}
                </a>
              </li>
              <li>
                <a href={contactHref(global.email, 'mailto')} className="tap flex items-center gap-3 font-medium wrap-anywhere transition-colors hover:text-primary">
                  <Mail size={17} className="shrink-0 text-primary-strong" aria-hidden="true" />
                  {global.email}
                </a>
              </li>
            </ul>

            <Link
              cta={footer.button}
              className="group mt-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white min-h-11 px-5 py-2.5 text-sm font-bold text-primary transition-all duration-200 hover:bg-primary hover:text-white"
            >
              {footer.button.label}
              <ArrowUpRight size={16} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>

            <div className="note-bar mt-8 bg-white px-5 py-3 text-sm shadow-soft">
              <h2 className="font-bold text-ink">{footer.safetyTitle}</h2>
              <Link cta={footer.safetyLink} className="mt-1 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4 lg:pointer-fine:min-h-9">
                {footer.safetyLink.label}
              </Link>
            </div>
          </StaggerItem>
        </Stagger>

        <div className="mt-14 flex flex-col gap-3 border-t border-primary/10 pt-6 text-xs text-slate lg:flex-row lg:items-center lg:justify-between">
          <p>© {new Date().getFullYear()} {global.legalName}. {footer.rights}</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-semibold text-primary">{footer.credentials}</span>
            <span className="hidden h-3 w-px sm:block bg-primary/15" aria-hidden="true" />
            <span>{global.poBox}</span>
          </p>
        </div>
      </div>
      {/* The hills around Machakos close every page. */}
      <SceneArt scene="hills" fill className="scene-fill h-32 sm:h-40 lg:h-52" />
    </footer>
  )
}
