import ScienceArt from '../ScienceArt.jsx'
import { ArrowDown, Check, Sparkles } from 'lucide-react'
import { Link } from '../ui/SmartLink.jsx'
import { Icon } from '../../lib/icons.jsx'
import { Reveal, Stagger, StaggerItem } from '../home/motion.jsx'
import Photo from '../ui/Photo.jsx'

export default function Services({ content }) {
  return (
    <section className="isolate overflow-clip relative bg-cream py-16 sm:py-20 lg:py-28" aria-labelledby="expert-services-title">
      <ScienceArt kind="trimethoprim" at="bottom-left" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <Reveal from="photo" className="lg:col-span-5">
            <div className="relative h-64 overflow-hidden rounded-3xl bg-white shadow-card sm:h-72">
              <Photo
                src={content.image}
                alt={content.imageAlt}
                sizes="(min-width: 1024px) 500px, 100vw"
                className="h-full w-full object-cover brightness-[1.08]"
              />
              {content.caption && <div className="absolute inset-x-5 bottom-5 flex items-center gap-3 rounded-2xl border border-white/70 bg-white px-4 py-3 shadow-card">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary">
                  <Sparkles size={18} aria-hidden="true" />
                </span>
                <p className="font-heading text-sm font-semibold text-ink">{content.caption}</p>
              </div>}
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-7">
            <span className="eyebrow">{content.eyebrow}</span>
            <h2 id="expert-services-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.7rem] text-balance">
              {content.title}
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-slate sm:text-[0.9375rem]">{content.lead}</p>
            <Link
              cta={content.link}
              className="tap group mt-6 inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-primary-strong"
            >
              {content.link.label}
              <ArrowDown size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-y-0.5" />
            </Link>
          </Reveal>
        </div>

        <Stagger from="tilt" className="photo-row mt-12" stagger={0.08}>
          {content.items.map((service, i) => (
            <StaggerItem key={i}>
              <article className="lift lift-line group relative flex h-full flex-col overflow-hidden rounded-2xl border border-mist/90 bg-white p-6 transition-all duration-300 hover:border-primary/25 hover:shadow-card-hover">
                <span className="icon-tile flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white">
                  <Icon name={service.icon} size={21} aria-hidden="true" />
                </span>
                <h3 className="mt-5 max-w-[85%] font-heading text-lg font-semibold leading-snug text-ink sm:text-xl">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate">{service.intro}</p>
                <ul className="mt-5 space-y-2.5 border-t border-mist/70 pt-5">
                  {service.bullets.map((bullet, b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary">
                        <Check size={11} strokeWidth={3} aria-hidden="true" />
                      </span>
                      {bullet}
                    </li>
                  ))}
                </ul>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
