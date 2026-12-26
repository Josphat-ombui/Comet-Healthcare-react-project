import ScienceArt from '../ScienceArt.jsx'
import { Compass, Target } from 'lucide-react'
import { Icon } from '../../lib/icons.jsx'
import { Reveal, Stagger, StaggerItem } from '../home/motion.jsx'
import Photo from '../ui/Photo.jsx'

export default function MissionVision({ content }) {
  return (
    <section className="overflow-clip relative isolate bg-ice py-16 sm:py-20 lg:py-28" aria-labelledby="expert-mission-title">
      <ScienceArt kind="helix" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-3xl">
          <span className="eyebrow">{content.eyebrow}</span>
          <h2 id="expert-mission-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.7rem] text-balance">
            {content.title}
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="group relative h-full min-h-[20rem] overflow-hidden rounded-3xl bg-white/70 shadow-card">
              <Photo
                src={content.image}
                alt={content.imageAlt}
                sizes="(min-width: 1024px) 500px, 100vw"
                className="h-full w-full min-h-[19rem] object-cover brightness-[1.08] transition-transform duration-[1400ms] ease-out group-hover:scale-105"
              />
              {content.caption && (
                <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/70 bg-white p-5 shadow-card">
                  {content.badge && <span className="chip bg-primary-50 text-primary">{content.badge}</span>}
                  <p className="mt-3 font-heading text-lg font-semibold leading-snug text-ink">{content.caption}</p>
                </div>
              )}
            </div>
          </Reveal>

          <div className="space-y-5 lg:col-span-7">
            <Reveal delay={0.12}>
              <article className="rounded-3xl border border-primary/10 bg-white p-6 shadow-card sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                    <Target size={19} aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-xl font-semibold text-ink sm:text-2xl">{content.missionTitle}</h3>
                </div>
                <div className="mt-5 space-y-3">
                  {content.missionPoints.map((paragraph, i) => (
                    <p key={i} className="flex gap-3 text-sm leading-relaxed text-slate sm:text-[0.9375rem]">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-strong" aria-hidden="true" />
                      {paragraph}
                    </p>
                  ))}
                </div>
              </article>
            </Reveal>

            <Reveal delay={0.18}>
              <article className="rounded-3xl border border-primary/10 bg-gradient-to-br from-primary-deeper to-primary-dark p-6 text-white sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white">
                    <Compass size={19} aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-xl font-semibold sm:text-2xl">{content.visionTitle}</h3>
                </div>
                <div className="mt-5 space-y-3">
                  {content.visionPoints.map((paragraph, i) => (
                    <p key={i} className="flex gap-3 text-sm leading-relaxed text-white/85 sm:text-[0.9375rem]">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/70" aria-hidden="true" />
                      {paragraph}
                    </p>
                  ))}
                </div>
              </article>
            </Reveal>
          </div>
        </div>

        <Stagger className="mt-10 flex flex-wrap items-center justify-center gap-3" stagger={0.07}>
          {content.values.map((value, i) => (
            <StaggerItem key={i}>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white px-4 py-2 text-xs font-bold text-primary">
                <Icon name="check" size={14} aria-hidden="true" /> {value}
              </span>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
