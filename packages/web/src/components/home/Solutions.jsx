import { ArrowRight, ArrowUpRight, FlaskConical } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Icon } from '../../lib/icons.jsx'
import { useMedia } from '../../context/ContentContext.jsx'
import { Reveal, Stagger, StaggerItem } from './motion.jsx'
import { photoSrc } from '../../lib/media.js'

const DEFAULT_ITEMS = [
  { icon: 'flask', title: 'CDMO & Contract Manufacturing', desc: 'End-to-end support from formulation and scale-up to packaging — one accountable partner for the whole drug lifecycle.' },
  { icon: 'file', title: 'Regulatory & Registration', desc: 'Dossier preparation, product registration and renewals across East Africa, handled by specialists who do it daily.' },
  { icon: 'shield', title: 'Quality Assurance & GMP', desc: 'Batch testing, SOPs, supplier verification and internal audits built on cGMP discipline practised for 20+ years.' },
  { icon: 'grad', title: 'Training & Digital Health', desc: 'Practical programmes for healthcare professionals and startups — regulatory compliance, digital tools and leadership.' },
]

export default function Solutions({ items = DEFAULT_ITEMS, heading = {} }) {
  const media = useMedia()
  const [featured, ...rest] = items.length ? items : DEFAULT_ITEMS

  return (
    <section id="solutions" className="relative overflow-hidden bg-white py-24 lg:py-32" aria-labelledby="solutions-title">

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">{heading.eyebrow || 'What we do'}</span>
            <h2 id="solutions-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.9rem] text-balance">
              {heading.title || 'Everything your product needs, under one roof'}
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="max-w-md lg:text-right">
            <p className="text-base leading-relaxed text-slate">
              {heading.lead || 'From pre-formulation to post-market surveillance, our senior specialists accelerate timelines and remove risk at every stage.'}
            </p>
          </Reveal>
        </div>

        <Stagger className="mt-14 grid gap-5 lg:grid-cols-12" stagger={0.1}>
          {/* Featured solution */}
          <StaggerItem className="lg:col-span-7">
            <div className="group flex h-full flex-col bg-primary-deeper">
              <div className="relative min-h-64 flex-1 overflow-hidden sm:min-h-80">
                <img
                  src={photoSrc(media, 'site.lab')}
                  alt="Quality control laboratory at Comet Healthcare"
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <span className="absolute left-0 top-0 inline-flex items-center gap-2 bg-primary-deeper px-4 py-2 text-xs font-bold text-white">
                  <FlaskConical size={15} className="text-azure" aria-hidden="true" />
                  Core capability
                </span>
              </div>

              <div className="p-7 sm:p-9">
                <h3 className="font-heading text-2xl font-semibold leading-tight text-white sm:text-3xl">
                  {featured.title}
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">{featured.desc}</p>
                <Link to="/services" className="btn btn-md mt-6 bg-white text-primary-deeper hover:bg-primary-100">
                  Explore this solution
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </StaggerItem>

          {/* Supporting solutions */}
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {rest.slice(0, 3).map((item) => (
              <StaggerItem key={item.title} className="h-full">
                <Link
                  to="/services"
                  className="group relative flex h-full items-start gap-5 overflow-hidden rounded-2xl border border-mist bg-cream/60 p-6 transition-all duration-300 hover:border-primary/25 hover:bg-white hover:shadow-card-hover"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-white">
                    <Icon name={item.icon} size={22} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-heading text-base font-bold text-ink sm:text-lg">{item.title}</span>
                    </span>
                    <span className="mt-1.5 block text-sm leading-relaxed text-slate">{item.desc}</span>
                  </span>
                  <ArrowUpRight size={18} className="absolute right-5 top-5 opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100 text-primary" aria-hidden="true" />
                </Link>
              </StaggerItem>
            ))}
          </div>
        </Stagger>

        <Reveal delay={0.2} className="mt-12 flex flex-col items-center justify-center gap-5 sm:flex-row">
          <Link
            to="/services"
            className="group inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-primary-strong"
          >
            View all services
            <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <span className="hidden h-5 w-px bg-mist sm:block" aria-hidden="true" />
          <Link
            to="/book"
            className="group inline-flex items-center gap-2 border border-primary/20 bg-white px-5 py-2.5 text-sm font-bold text-primary transition-all duration-300 hover:border-primary hover:bg-primary-50"
          >
            Book a specialist
            <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
