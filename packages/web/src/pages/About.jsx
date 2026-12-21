import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import PhotoGrid from '../components/PhotoGrid.jsx'
import SectionReveal from '../components/SectionReveal'
import Button from '../components/ui/Button.jsx'
import Photo from '../components/ui/Photo.jsx'
import CTASection from '../components/CTASection'
import { Icon } from '../lib/icons.jsx'
import { ROUTES } from '../lib/navigation.js'
import { useContent, useMedia } from '../context/ContentContext.jsx'
import { photoSrc } from '../lib/media.js'
import usePageMeta from '../lib/usePageMeta.js'
import { contactHref, DEFAULT_GLOBAL } from '../lib/site.js'
import { PLANT_TOUR } from '../lib/pageExtras.js'

const CERTIFICATIONS = [
  { icon: 'shieldcheck', title: 'PPB Certified', desc: 'Fully licensed by the Pharmacy & Poisons Board.' },
  { icon: 'award', title: 'GMP Compliant', desc: 'Audited manufacturing to recognised quality standards.' },
  { icon: 'globe', title: 'East Africa operations', desc: 'Serving Kenya, Uganda, Tanzania, Rwanda and South Sudan.' },
]

const FALLBACK = {
  hero: {
    eyebrow: 'About Us',
    title: 'About Comet Healthcare',
    lead: 'Building a distinguished reputation and gaining extensive experience over 20 years of pharmaceutical excellence in Kenya and East Africa.',
  },
  story: {
    eyebrow: 'Our Story',
    title: 'Leading Pharmaceutical Manufacturer in Kenya & East Africa',
    paragraphs: [
      'Comet Healthcare Ltd has built a distinguished reputation and gained extensive experience over the last 20 years. Our purpose is to bridge the gaps that limit access to essential medicines and healthcare support in Kenya.',
      'We are a manufacturer of generic and brand pharmaceuticals with a mission to provide high quality, safe, efficacious, and cost-effective medicines to alleviate global health challenges.',
      'Our dedicated team continuously works to develop innovative pharmaceutical solutions that address the evolving healthcare needs of our communities. We invest in research to improve existing formulations and create new treatment options that are both effective and accessible.',
    ],
    image: '/images/pharma.jpg',
    stats: [
      { icon: 'building', value: '20+', label: 'Years in Operation' },
      { icon: 'pill', value: '14+', label: 'Products' },
      { icon: 'users', value: '100+', label: 'Team Members' },
      { icon: 'microscope', value: 'BP', label: 'Compliant Standards' },
    ],
  },
  journey: {
    eyebrow: 'Our Journey',
    title: 'Milestones',
    items: [
      { year: '2006', title: 'Founded', desc: 'Comet Healthcare Ltd was established with a vision to provide affordable, quality pharmaceuticals to Kenya.' },
      { year: '2010', title: 'PPB Licensed', desc: 'Received full manufacturing and distribution licenses from Kenya\'s Pharmacy and Poisons Board.' },
      { year: '2015', title: 'Regional Expansion', desc: 'Expanded distribution networks across East Africa, serving Uganda, Tanzania, Rwanda, and South Sudan.' },
      { year: '2020', title: 'Digital Transformation', desc: 'Embraced digital health solutions including e-pharmacy integration and WhatsApp-based prescription support.' },
      { year: '2024', title: 'CDMO Launch', desc: 'Launched full-service Contract Development and Manufacturing Organization capabilities.' },
      { year: '2026', title: '20 Years Strong', desc: 'Celebrating two decades of pharmaceutical excellence and community impact.' },
    ],
  },
  values: {
    eyebrow: 'What Guides Us',
    title: 'Core Values',
    items: [
      { icon: 'shield', title: 'Integrity', desc: 'We uphold the highest ethical standards in all our operations. Transparency, honesty, and accountability guide every decision we make.' },
      { icon: 'award', title: 'Excellence', desc: 'We strive for excellence in everything we do, from product development to customer service, setting the bar high for pharmaceutical manufacturing.' },
      { icon: 'bulb', title: 'Innovation', desc: 'We invest in research and development to create innovative solutions that address the evolving healthcare needs of our communities.' },
      { icon: 'heart', title: 'Quality Assurance', desc: 'Patient safety is our top priority. We maintain rigorous quality control standards at every stage of pharmaceutical production.' },
    ],
  },
}

export default function About() {
  const { site } = useContent()
  const media = useMedia()
  const about = site?.about || {}
  const hero = { ...FALLBACK.hero, ...(about.hero || {}) }
  const story = { ...FALLBACK.story, ...(about.story || {}) }
  const journey = { ...FALLBACK.journey, ...(about.journey || {}) }
  const values = { ...FALLBACK.values, ...(about.values || {}) }

  const global = { ...DEFAULT_GLOBAL, ...(site?.global || {}) }

  usePageMeta({ title: hero.title, description: hero.lead })

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        lead={hero.lead}
        image={photoSrc(media, 'facility.exterior')}
        imageAlt="Main entrance of the Comet Healthcare plant in Machakos"
        imagePosition="center 60%"
      />

      {/* Story */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-6">
                <span className="text-primary font-semibold text-sm">{story.eyebrow}</span>
                <h2 className="text-3xl md:text-4xl font-bold text-ink font-heading leading-tight">
                  {story.title}
                </h2>
                {(story.paragraphs || []).map((p, i) => (
                  <p key={i} className="text-slate leading-relaxed">{p}</p>
                ))}
                <Link
                  to={ROUTES.purpose}
                  className="group inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-primary-strong"
                >
                  Explore our purpose
                  <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  {(story.stats || []).map((stat) => (
                    <div key={stat.label} className="bg-cream p-6 rounded-2xl text-center">
                      <Icon name={stat.icon} size={28} className="text-primary mx-auto mb-3" />
                      <div className="text-3xl font-bold text-ink font-heading">{stat.value}</div>
                      <div className="text-sm text-slate mt-1">{stat.label}</div>
                    </div>
                  ))}
                </div>
                <div className="rounded-2xl overflow-hidden">
                  <Photo src={story.image || photoSrc(media, 'site.pharma')} alt="Quality control team at work in the Comet Healthcare laboratory" sizes="(min-width: 1024px) 600px, 100vw" className="aspect-[3/2] w-full object-cover" />
                </div>
              </div>
            </div>
          </SectionReveal>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 lg:py-28 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="text-center mb-16">
              <span className="text-primary font-semibold text-sm">{journey.eyebrow}</span>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-ink mt-3 font-heading">{journey.title}</h2>
            </div>
          </SectionReveal>
          <ol className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {(journey.items || []).map((m, i) => (
              <li key={`${m.year}-${i}`} className="border-t-4 border-primary pt-5">
                <span className="text-3xl font-medium text-primary">{m.year}</span>
                <h3 className="mt-2 text-lg font-semibold text-ink">{m.title}</h3>
                <p className="mt-2 leading-relaxed text-slate">{m.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="text-center mb-16">
              <span className="text-primary font-semibold text-sm">{values.eyebrow}</span>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-ink mt-3 font-heading">{values.title}</h2>
              <Link
                to={ROUTES.culture}
                className="group mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-primary-strong"
              >
                See how we work together
                <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </SectionReveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(values.items || []).map((v, i) => (
              <SectionReveal key={`${v.title}-${i}`} delay={i * 100}>
                <div className="bg-white p-8 rounded-2xl hover:shadow-card-hover transition-all duration-300 border border-mist text-center">
                  <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-5">
                    <Icon name={v.icon} size={28} className="text-primary" />
                  </div>
                  <h3 className="text-xl font-bold text-ink mb-3 font-heading">{v.title}</h3>
                  <p className="text-slate text-sm leading-relaxed">{v.desc}</p>
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      <PhotoGrid id="plant" content={{ ...PLANT_TOUR, ...about.plant }} muted />

      <section className="py-16 lg:py-24" aria-labelledby="credentials-title">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div>
            <h2 id="credentials-title" className="text-2xl font-semibold text-ink sm:text-3xl">Certifications</h2>
            <ul className="mt-6 divide-y divide-mist border-y border-mist">
              {CERTIFICATIONS.map((item) => (
                <li key={item.title} className="flex items-start gap-4 py-5">
                  <Icon name={item.icon} size={22} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <h3 className="font-semibold text-ink">{item.title}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed text-slate">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-ink sm:text-3xl">Contact and location</h2>
            <address className="mt-6 space-y-3 border-l-4 border-primary bg-ice p-6 not-italic leading-relaxed text-slate sm:p-8">
              <p className="text-lg font-semibold text-ink">Comet Healthcare Ltd</p>
              <p>{global.address}</p>
              <p>{global.poBox}</p>
              <p><a href={contactHref(global.phone)} className="font-semibold text-primary hover:underline">{global.phone}</a></p>
              <p><a href={contactHref(global.email, 'mailto')} className="break-all font-semibold text-primary hover:underline">{global.email}</a></p>
              <p className="text-sm">{global.hours}</p>
            </address>
            <Button to="/contact" className="mt-6">Contact our team <ArrowRight size={16} aria-hidden="true" /></Button>
          </div>
        </div>
      </section>

      <CTASection />
    </>
  )
}
