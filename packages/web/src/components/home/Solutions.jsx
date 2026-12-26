import ScienceArt from '../ScienceArt.jsx'
import Photo from '../ui/Photo.jsx'
import { ArrowRight, ArrowUpRight, FlaskConical } from 'lucide-react'
import { Link } from '../ui/SmartLink.jsx'
import { Icon } from '../../lib/icons.jsx'
import { Reveal, Stagger, StaggerItem } from './motion.jsx'

export default function Solutions({ content }) {
  const [featured, ...rest] = content.items

  return (
    <section id="solutions" className="isolate overflow-clip relative bg-white py-16 sm:py-24 lg:py-32" aria-labelledby="solutions-title">
      <ScienceArt kind="glass" at="bottom-right" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">{content.eyebrow}</span>
            <h2 id="solutions-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.9rem] text-balance">
              {content.title}
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="max-w-md lg:text-right">
            <p className="text-base leading-relaxed text-slate">
              {content.lead}
            </p>
          </Reveal>
        </div>

        <Stagger className="mt-14 grid gap-5 lg:grid-cols-12" stagger={0.1}>
          {/* Featured solution */}
          <StaggerItem className="lg:col-span-7">
            <div className="group flex h-full flex-col overflow-hidden rounded-3xl bg-primary-deeper glow-deep shadow-card">
              <div className="relative min-h-64 flex-1 overflow-hidden sm:min-h-80">
                <Photo
                  src={content.image}
                  alt={content.imageAlt}
                  sizes="(min-width: 1024px) 700px, 100vw"
                  className="absolute inset-0 h-full w-full object-cover mask-b-from-80% transition-transform duration-[1200ms] ease-out-strong group-hover:scale-105"
                />
                {content.badge && (
                  <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-primary-deeper px-4 py-2 text-xs font-bold text-white">
                    <FlaskConical size={15} className="text-azure" aria-hidden="true" />
                    {content.badge}
                  </span>
                )}
              </div>

              <div className="p-7 sm:p-9">
                <h3 className="font-heading text-2xl font-semibold leading-tight text-white sm:text-3xl">
                  {featured?.title}
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">{featured?.desc}</p>
                <Link cta={content.featureLink} className="btn btn-md mt-6 btn-on-deep">
                  {content.featureLink.label}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </StaggerItem>

          {/* Supporting solutions */}
          <div className="grid gap-5 lg:col-span-5">
            {rest.map((item, i) => (
              <StaggerItem key={i} className="h-full">
                <Link
                  to={item.to}
                  className="lift lift-line group relative flex h-full items-start gap-5 overflow-hidden rounded-2xl border border-mist bg-cream/60 p-6 transition-all duration-300 hover:border-primary/25 hover:bg-white hover:shadow-card-hover"
                >
                  <span className="icon-tile flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-white">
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
            cta={content.primary}
            className="tap group inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-primary-strong"
          >
            {content.primary.label}
            <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <span className="hidden h-5 w-px bg-mist sm:block" aria-hidden="true" />
          <Link
            cta={content.secondary}
            className="group inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white min-h-11 px-5 py-2.5 text-sm font-bold text-primary transition-all duration-300 hover:border-primary hover:bg-primary-50"
          >
            {content.secondary.label}
            <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
