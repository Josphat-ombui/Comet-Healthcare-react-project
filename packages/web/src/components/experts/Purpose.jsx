import ScienceArt from '../ScienceArt.jsx'
import { Check, HeartHandshake, Target } from 'lucide-react'
import { Reveal, Stagger, StaggerItem } from '../home/motion.jsx'
import Photo from '../ui/Photo.jsx'

export default function Purpose({ content }) {
  const { left, right } = content
  return (
    <section className="isolate overflow-clip relative bg-cream py-16 sm:py-20 lg:py-28" aria-labelledby="expert-purpose-title">
      <ScienceArt kind="carbon" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-3xl">
          <span className="eyebrow">{content.eyebrow}</span>
          <h2 id="expert-purpose-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.7rem] text-balance">
            {content.title} <span className="text-gradient">{content.highlight}</span>
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <Reveal delay={0.08}>
            <article className="group relative flex h-full min-h-[26rem] flex-col justify-end overflow-hidden rounded-3xl border border-primary/10 bg-white shadow-card">
              <Photo
                src={left.image}
                alt={left.imageAlt}
                sizes="(min-width: 1024px) 600px, 100vw"
                className="absolute inset-0 h-full w-full object-cover brightness-[1.05] transition-transform duration-[1400ms] ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/95 to-white/20" aria-hidden="true" />
              <div className="relative p-7 sm:p-9">
                {left.badge && (
                  <span className="chip bg-primary-50 text-primary">
                    <HeartHandshake size={14} aria-hidden="true" /> {left.badge}
                  </span>
                )}
                <h3 className="mt-5 font-heading text-2xl font-semibold leading-tight text-ink sm:text-3xl text-balance">
                  {left.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-slate sm:text-[0.9375rem]">{left.body}</p>
              </div>
            </article>
          </Reveal>

          <Reveal delay={0.16} from="right">
            <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-mist bg-white shadow-card">
              <div className="relative h-48 overflow-hidden sm:h-56">
                <Photo
                  src={right.image}
                  alt={right.imageAlt}
                  sizes="(min-width: 1024px) 600px, 100vw"
                  className="h-full w-full object-cover brightness-[1.08]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white/85 to-transparent" aria-hidden="true" />
                {right.badge && (
                  <span className="absolute bottom-4 left-5 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-primary shadow-card">
                    <Target size={14} aria-hidden="true" /> {right.badge}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-7 sm:p-9">
                <h3 className="font-heading text-2xl font-semibold leading-tight text-ink sm:text-3xl">{right.title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-slate sm:text-[0.9375rem]">{right.body}</p>
                <Stagger className="mt-6 grid gap-2.5 sm:grid-cols-2" stagger={0.07}>
                  {right.points.map((area, i) => (
                    <StaggerItem key={i}>
                      <div className="flex items-center gap-2.5 rounded-xl border border-primary/10 bg-primary-50/60 px-3.5 py-3 text-sm font-semibold text-ink">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                          <Check size={12} strokeWidth={3} aria-hidden="true" />
                        </span>
                        {area}
                      </div>
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
