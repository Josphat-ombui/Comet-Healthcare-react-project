import ScienceArt from '../ScienceArt.jsx'
import { Check, Sparkles } from 'lucide-react'
import StatValue from '../ui/StatValue.jsx'
import { Reveal, Stagger, StaggerItem } from '../home/motion.jsx'
import Photo from '../ui/Photo.jsx'

function Metric({ metric }) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 p-5 transition-all duration-300 hover:border-white/30 hover:bg-white/15">
      <div className="font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        <StatValue value={metric.value} />
      </div>
      <div className="mt-2 text-xs font-bold text-white/90">{metric.label}</div>
      <div className="mt-1 text-xs leading-relaxed text-white/65">{metric.detail}</div>
    </div>
  )
}

export default function WellbeingSection({ content }) {
  return (
    <section id="wellbeing" className="overflow-clip relative isolate scroll-mt-36 bg-primary-deeper py-16 sm:py-20 lg:py-28" aria-labelledby="purpose-wellbeing-title">
      <ScienceArt kind="helix" dark />
      <div className="absolute inset-0 -z-20" aria-hidden="true">
        <Photo src={content.image} alt="" className="h-full w-full object-cover" />
      </div>
      <div className="absolute inset-0 -z-10 bg-primary-deeper/90" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <Reveal>
              {content.eyebrow && (
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold text-white">
                  <Sparkles size={13} aria-hidden="true" /> {content.eyebrow}
                </span>
              )}
              <h2 id="purpose-wellbeing-title" className="mt-5 font-heading text-3xl font-semibold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-[2.7rem] text-balance">
                {content.title}
              </h2>
              <div className="mt-6 max-w-xl space-y-4">
                {content.paragraphs.map((paragraph, i) => (
                  <p key={i} className="text-sm leading-relaxed text-white/85 sm:text-[0.9375rem]">
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>

            <Stagger from="zoom" className="mt-7 flex flex-wrap gap-2.5" stagger={0.07}>
              {content.badges.map((badge, i) => (
                <StaggerItem key={i}>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white">
                    <Check size={13} aria-hidden="true" /> {badge}
                  </span>
                </StaggerItem>
              ))}
            </Stagger>

            <Reveal delay={0.16} className="mt-9 border-l-2 border-white/40 pl-5">
              <p className="font-heading text-lg font-semibold leading-snug text-white sm:text-xl">
                {content.statement}
              </p>
              <p className="mt-2 text-xs font-semibold text-white/60">
                {content.imageCaption}
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <Stagger from="zoom" className="grid gap-4 sm:grid-cols-2" stagger={0.09}>
              {content.metrics.map((metric, i) => (
                <StaggerItem key={i}>
                  <Metric metric={metric} />
                </StaggerItem>
              ))}
              {content.note && <StaggerItem className="sm:col-span-2">
                <div className="glass rounded-2xl px-5 py-4 text-center">
                  <p className="text-xs font-bold text-white/70">{content.noteEyebrow}</p>
                  <p className="mt-1 font-heading text-base font-semibold text-white">{content.note}</p>
                </div>
              </StaggerItem>}
            </Stagger>
          </div>
        </div>
      </div>
    </section>
  )
}
