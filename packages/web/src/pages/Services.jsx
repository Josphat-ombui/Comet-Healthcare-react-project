import {
  ArrowRight, CheckCircle2,
} from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import PhotoGrid from '../components/PhotoGrid.jsx'
import Photo from '../components/ui/Photo.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import SectionReveal from '../components/SectionReveal.jsx'
import Button from '../components/ui/Button.jsx'
import CTA from '../components/CTASection.jsx'
import { Icon } from '../lib/icons.jsx'
import { useContent, useMedia } from '../context/ContentContext.jsx'
import { photoSrc } from '../lib/media.js'
import usePageMeta from '../lib/usePageMeta.js'
import { PRODUCTION_ROUTE, SERVICE_PHOTOS } from '../lib/pageExtras.js'

const STEPS = [
  { title: 'Share your brief', desc: 'Tell us about your product, timeline and goals. Our team will review it and match you with the right specialist.' },
  { title: 'Receive a custom proposal', desc: 'We outline the scope, timeline and investment required, with no obligation.' },
  { title: 'Start the partnership', desc: 'Begin with a consultation or pilot batch, and we will guide you through each phase from dossier to market.' },
]

const services = [
  {
    icon: 'flask',
    title: 'CDMO & Contract Manufacturing',
    blurb: 'Bespoke end-to-end development and manufacturing partnerships at any scale.',
    items: [
      'Pre-formulation studies & formulation development',
      'Scale-up and technology transfer to GMP lines',
      'Process optimisation and packaging design',
      'Analytical method development & validation',
    ],
    tag: 'Book a CDMO consultation',
    slug: 'christopher-musembi',
  },
  {
    icon: 'file',
    title: 'Regulatory Affairs & Registration',
    blurb: 'Get products registered across East Africa without the guesswork.',
    items: [
      'Dossier preparation and submission',
      'Product registration and renewals (PPB + EAC)',
      'Pharmacopoeia alignment and labelling review',
      'Post-approval change management',
    ],
    tag: 'Book a regulatory consultation',
    slug: 'dr-peter-asingo',
  },
  {
    icon: 'shield',
    title: 'Quality Assurance & GMP Compliance',
    blurb: 'Independent quality discipline from batch release to plant readiness.',
    items: [
      'Batch testing, release and documentation',
      'SOP development and training',
      'Supplier and raw-material verification',
      'Internal audits & continuous improvement',
    ],
    tag: 'Book a QA consultation',
    slug: 'dr-george-wafula',
  },
  {
    icon: 'microscope',
    title: 'R&D & Formulation Science',
    blurb: 'Scientific problem-solving for solid orals, FDCs and novel formats.',
    items: [
      'Pre-formulation and excipient selection',
      'Fixed-dose combination development',
      'Bioequivalence-driven optimisation',
      'Scale-up batch strategy',
    ],
    tag: 'Book an R&D consultation',
    slug: 'christopher-musembi',
  },
  {
    icon: 'grad',
    title: 'Training & Digital Health',
    blurb: 'Practical programs that build capability inside your organisation.',
    items: [
      'Regulatory compliance & safety training',
      'Digital tools & website security',
      'Healthcare branding & communication',
      'Leadership & professional growth',
    ],
    tag: 'Book a training consultation',
    slug: 'dr-peter-asingo',
  },
  {
    icon: 'package',
    title: 'Pharmaceutical Products & Supply',
    blurb: 'Affordable, quality-assured medicines for facilities and distributors.',
    items: [
      '14+ registered product lines',
      'County facility and NGO partnership supply',
      'Distributor and stockist programmes',
      'Certificate of Analysis with every batch',
    ],
    tag: 'Request our product catalogue',
    slug: null,
  },
  {
    icon: 'trend',
    title: 'Affordable Access Initiatives',
    blurb: 'Public-health programmes that make essential medicines reach further.',
    items: [
      'Collaboration with county health facilities',
      'NGO partnership programs',
      'Community health outreach',
    ],
    tag: 'Talk to partnerships',
    slug: 'peter-ngossi',
  },
]

export default function Services() {
  const { site } = useContent()
  const media = useMedia()

  // Use CMS data if available, otherwise fall back to local services
  const cmsServices = site?.services || {}
  const hero = { ...{ eyebrow: 'What We Offer', title: 'Services built for the whole drug lifecycle', lead: 'Direct expert consultation layered on 20+ years of GMP manufacturing — so you can move faster with people who have done it before.' }, ...(cmsServices.hero || {}) }
  // Render from CMS if items exist, otherwise use local services fallback
  const serviceList = cmsServices.items && cmsServices.items.length > 0 ? cmsServices.items : services

  usePageMeta({ title: 'Our Services', description: hero.lead })

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        lead={hero.lead}
        image={photoSrc(media, 'facility.production')}
        imageAlt="Liquid filling and capping line at Comet Healthcare"
      >
        <Button to="/book" size="lg">
          Book a consultation <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </PageHero>

      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {serviceList.map((s, i) => (
              <SectionReveal
                key={`${s.title}-${i}`}
                delay={(i % 3) * 80}
                className={i === serviceList.length - 1 && i % 6 === 0 ? 'md:col-span-2 lg:col-span-3 [&>.card]:md:flex-row [&_img]:md:w-1/2' : ''}
              >
                <div className="card card-hover flex h-full flex-col">
                  {SERVICE_PHOTOS[s.icon] && (
                    <Photo
                      src={SERVICE_PHOTOS[s.icon].image}
                      alt={SERVICE_PHOTOS[s.icon].alt}
                      sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
                      className="aspect-[2/1] w-full object-cover"
                    />
                  )}
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <Icon name={s.icon} size={28} className="mb-4 text-primary" aria-hidden="true" />
                  <h3 className="font-heading text-xl font-semibold text-ink mb-1.5">{s.title}</h3>
                  <p className="text-sm text-slate mb-4">{s.blurb}</p>
                  <ul className="space-y-2.5 mb-6 flex-1">
                    {(s.items || []).map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-ink/80">
                        <CheckCircle2 size={16} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  {s.slug ? (
                    <Button to={`/book/${s.slug}`} variant="outline" size="sm" className="mt-auto">
                      {s.tag} <ArrowRight size={14} aria-hidden="true" />
                    </Button>
                  ) : (
                    <Button to="/products#catalogue" variant="outline" size="sm" className="mt-auto">
                      {s.tag} <ArrowRight size={14} aria-hidden="true" />
                    </Button>
                  )}
                  </div>
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-primary/10 bg-ice p-10 shadow-card lg:p-14">
            <div className="relative">
              <SectionHeading
                eyebrow="Not sure where to start?"
                title="Tell us what you're trying to build."
                lead="Send your brief and the right specialist will reach out with a concrete next step — usually within one business day."
              />
              <div className="mt-8 flex flex-wrap gap-3">
                <Button to="/contact" variant="primary" size="md">
                  Send an inquiry <ArrowRight size={16} aria-hidden="true" />
                </Button>
                <Button to="/experts" variant="outline" size="md">
                  Browse all experts
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PhotoGrid id="route" content={{ ...PRODUCTION_ROUTE, ...cmsServices.route }} numbered muted />

      <section className="py-16 lg:py-24" aria-labelledby="how-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading id="how-title" title="How it works" />
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="border-t-4 border-primary pt-5">
                <span className="text-3xl font-medium text-primary">{i + 1}</span>
                <h3 className="mt-2 text-xl font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-slate">{step.desc}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 grid gap-8 bg-ice p-6 sm:p-10 md:grid-cols-2">
            <div>
              <h3 className="text-xl font-semibold text-ink">What you can rely on</h3>
              <ul className="mt-4 space-y-3 text-slate">
                {['20+ years GMP expertise', 'End-to-end CDMO capabilities', 'Regulatory experience across East Africa'].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 size={19} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-ink">Industries we serve</h3>
              <p className="mt-4 leading-relaxed text-slate">
                Pharmaceuticals, biotechnology, medical devices and nutrition, from early-stage development to commercial-scale manufacturing.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CTA />
    </>
  )
}
