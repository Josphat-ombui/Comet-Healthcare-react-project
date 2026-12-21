import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, ShieldCheck } from 'lucide-react'
import { useContent, useMedia } from '../context/ContentContext.jsx'
import { photoSrc } from '../lib/media.js'
import Photo from './ui/Photo.jsx'

// The shared conversion band used at the end of the homepage and inner pages.
// Copy and photo come from the CMS `home.finalCta` branch so every page stays
// in sync.
export default function CTASection() {
  const { site } = useContent()
  const media = useMedia()
  const cta = {
    badge: "Let's build what's next",
    title: 'Have a product question worth',
    highlight: "an expert's time?",
    lead: "Book a direct consultation or start the conversation with our business development team — from formulation to registration, we've done it before.",
    primary: { label: 'Book a Consultation', to: '/book' },
    secondary: { label: 'Send an Inquiry', to: '/contact' },
    tertiary: { label: 'Explore our services', to: '/services' },
    assurances: ['PPB Certified', 'GMP Compliant', 'Senior specialists', 'East Africa'],
    panelImageKey: 'facility.hero',
    ...(site?.home?.finalCta || {}),
  }

  return (
    <section className="bg-primary-deeper text-white" aria-labelledby="cta-title">
      <div className="lg:grid lg:min-h-[30rem] lg:grid-cols-2">
        <div className="relative h-56 sm:h-80 lg:order-2 lg:h-auto">
          <Photo
            src={photoSrc(media, cta.panelImageKey || 'facility.hero')}
            alt=""
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:mr-0 lg:max-w-[40rem] lg:self-center lg:px-8 lg:pr-16">
          {cta.badge && <p className="text-sm font-semibold text-azure">{cta.badge}</p>}
          <h2 id="cta-title" className="mt-3 text-3xl font-semibold leading-tight text-balance sm:text-4xl">
            {cta.title} {cta.highlight}
          </h2>
          <p className="mt-5 max-w-xl leading-relaxed text-white/85 sm:text-lg">{cta.lead}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to={cta.primary?.to || '/book'} className="btn btn-lg bg-white text-primary-deeper hover:bg-primary-100">
              <CalendarDays size={17} aria-hidden="true" /> {cta.primary?.label || 'Book a Consultation'}
            </Link>
            <Link to={cta.secondary?.to || '/contact'} className="btn btn-lg btn-outline-light">
              {cta.secondary?.label || 'Send an Inquiry'}
            </Link>
          </div>
          <Link to={cta.tertiary?.to || '/services'} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white underline-offset-4 hover:underline">
            {cta.tertiary?.label || 'Explore our services'} <ArrowRight size={15} aria-hidden="true" />
          </Link>
          {(cta.assurances || []).length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/20 pt-6 text-sm text-white/85">
              {cta.assurances.map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <ShieldCheck size={16} className="text-azure" aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
