import { Link } from './ui/SmartLink.jsx'
import { useContent } from '../context/ContentContext.jsx'
import { contactHref } from '../lib/site.js'
import { ROUTES } from '../lib/navigation.js'
import { IS_PREVIEW } from '../lib/preview.js'
import { FacebookIcon, InstagramIcon, LinkedInIcon, TikTokIcon, XIcon, YouTubeIcon } from './SocialIcons'
import Logo from './Logo.jsx'
import ScienceArt from './art/ScienceArt.jsx'
import { TextLink, wrap } from './ui/Layout.jsx'

const socials = [
  { key: 'facebook', label: 'Facebook', node: <FacebookIcon size={16} /> },
  { key: 'x', label: 'X (Twitter)', node: <XIcon size={16} /> },
  { key: 'linkedin', label: 'LinkedIn', node: <LinkedInIcon size={16} /> },
  { key: 'instagram', label: 'Instagram', node: <InstagramIcon size={16} /> },
  { key: 'youtube', label: 'YouTube', node: <YouTubeIcon size={16} /> },
  { key: 'tiktok', label: 'TikTok', node: <TikTokIcon size={16} /> },
]

function LinkList({ title, links }) {
  return (
    <div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="mt-3">
        {links.map((link, i) => (
          <li key={i}>
            <Link cta={link} className="soft flex min-h-11 items-center underline-offset-4 hover:text-primary hover:underline lg:pointer-fine:min-h-9">{link.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Footer() {
  const { global, footer } = useContent().site
  return (
    <footer data-edit={IS_PREVIEW ? 'footer' : undefined} className="bg-ice text-ink">
      <div className={`${wrap} pb-28 pt-14 lg:pb-14 lg:pt-20`}>
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-12">
          <div className="col-span-2 lg:col-span-4">
            <Link to={ROUTES.home} className="inline-flex max-w-full items-center" aria-label={`${global.brand} home`}>
              <Logo markClassName="h-16" />
            </Link>
            <p className="soft mt-5 max-w-sm leading-relaxed">{footer.about}</p>
            <ul className="mt-5 -ml-3 flex">
              {socials.filter(({ key }) => global.socials[key]).map(({ key, label, node }) => (
                <li key={key}>
                  <a href={global.socials[key]} aria-label={`Follow ${global.brand} on ${label}`} target="_blank" rel="noopener noreferrer" className="flex h-11 w-11 items-center justify-center transition-colors hover:text-primary">
                    {node}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-2"><LinkList title={footer.companyTitle} links={footer.companyLinks} /></div>
          <div className="lg:col-span-2"><LinkList title={footer.exploreTitle} links={footer.exploreLinks} /></div>
          <div className="col-span-2 lg:col-span-4">
            <h2 className="text-lg font-semibold">{footer.contactTitle}</h2>
            <address className="mt-4 space-y-3 not-italic leading-relaxed">
              <p className="soft max-w-xs">{global.address}</p>
              <p><a href={contactHref(global.phone)} className="tap font-semibold hover:text-primary hover:underline">{global.phone}</a></p>
              <p><a href={contactHref(global.email, 'mailto')} className="tap wrap-anywhere font-semibold hover:text-primary hover:underline">{global.email}</a></p>
            </address>
            <TextLink cta={footer.button} className="mt-5" />
            <p className="mt-8 border-t border-ink/15 pt-4">
              <span className="block font-semibold">{footer.safetyTitle}</span>
              <Link cta={footer.safetyLink} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4 lg:pointer-fine:min-h-9">{footer.safetyLink.label}</Link>
            </p>
          </div>
        </div>
        <ScienceArt kind={footer.art} band className="mt-14" />
        <div className="soft flex flex-col gap-x-8 gap-y-2 pt-6 text-sm lg:flex-row lg:justify-between">
          <p>© {new Date().getFullYear()} {global.legalName}. {footer.rights}</p>
          <p>{footer.credentials}</p>
          <p>{global.poBox}</p>
        </div>
      </div>
    </footer>
  )
}
