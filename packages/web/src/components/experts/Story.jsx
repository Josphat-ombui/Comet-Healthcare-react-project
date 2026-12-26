import ScienceArt from '../ScienceArt.jsx'
import { BadgeCheck, Building2 } from 'lucide-react'
import { Reveal, Stagger, StaggerItem } from '../home/motion.jsx'
import Photo from '../ui/Photo.jsx'

export default function Story({ content }) {
  return (
    <section className="isolate overflow-clip relative bg-white py-16 sm:py-20 lg:py-28" aria-labelledby="expert-story-title">
      <ScienceArt kind="ibuprofen" at="bottom-right" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <Reveal>
              <span className="eyebrow">{content.eyebrow}</span>
              <h2 id="expert-story-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.7rem] text-balance">
                {content.title}
              </h2>
              <div className="mt-6 space-y-5">
                {content.paragraphs.map((paragraph, i) => (
                  <p
                    key={i}
                    className={`leading-relaxed text-slate ${i === 0 ? 'text-base font-medium text-ink/80 sm:text-[1.0625rem]' : 'text-sm sm:text-[0.9375rem]'}`}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <Reveal delay={0.12} from="right">
              <div className="group relative overflow-hidden rounded-3xl bg-primary-50 shadow-card">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Photo
                    src={content.image}
                    alt={content.imageAlt}
                    sizes="(min-width: 1024px) 600px, 100vw"
                    className="h-full w-full object-cover brightness-[1.08] transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary-deeper/80 via-transparent to-transparent" aria-hidden="true" />
                  {content.badge && <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-primary shadow-card">
                    <Building2 size={14} aria-hidden="true" /> {content.badge}
                  </div>}
                  {content.caption && <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/70 bg-white p-4 shadow-card sm:p-5">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                        <BadgeCheck size={20} aria-hidden="true" />
                      </span>
                      <p className="font-heading text-base font-semibold leading-snug text-ink sm:text-lg">
                        {content.caption}
                      </p>
                    </div>
                  </div>}
                </div>
              </div>
            </Reveal>

            <Stagger from="zoom" className="mt-6 grid grid-cols-2 gap-3 sm:gap-4" stagger={0.08}>
              {content.stats.map((stat, i) => (
                <StaggerItem key={i}>
                  <div className="rounded-2xl border border-primary/10 bg-cream/70 px-4 py-5 text-center transition-colors hover:bg-white hover:shadow-card sm:px-5">
                    <div className="font-heading text-2xl font-semibold tracking-tight text-gradient sm:text-3xl">
                      {stat.value}
                    </div>
                    <div className="mt-1.5 text-xs font-semibold text-slate">{stat.label}</div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </div>
    </section>
  )
}
