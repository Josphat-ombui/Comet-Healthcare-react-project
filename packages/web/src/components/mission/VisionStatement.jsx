import ScienceArt from '../ScienceArt.jsx'
import { ArrowUpRight, Compass } from 'lucide-react'
import { SmartImage } from '../ui/SmartImage.jsx'
import { Reveal, Stagger, StaggerItem } from '../home/motion.jsx'

export default function VisionStatement({ content }) {
  return (
    <section id="vision" className="relative isolate overflow-clip scroll-mt-36 bg-cream py-16 sm:py-20 lg:py-28" aria-labelledby="mission-vision-title">
      <ScienceArt kind="lattice" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <div className="order-2 lg:order-1">
          <Reveal>
            <span className="eyebrow">{content.eyebrow}</span>
            <h2 id="mission-vision-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.14] tracking-tight text-ink sm:text-4xl lg:text-[2.65rem] text-balance">
              {content.title}
            </h2>
            <p className="mt-5 text-lg font-semibold leading-relaxed text-primary-deeper">{content.lead}</p>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="mt-6 space-y-4">
              {content.paragraphs.map((paragraph, i) => (
                <p key={i} className="text-[0.9375rem] leading-relaxed text-slate">{paragraph}</p>
              ))}
            </div>
          </Reveal>

          {content.quote && <Reveal delay={0.16}>
            <blockquote className="mt-8 flex items-start gap-4 rounded-2xl border-l-4 border-primary bg-white p-5">
              <Compass size={22} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              <p className="font-heading text-lg font-semibold leading-snug text-ink">“{content.quote}”</p>
            </blockquote>
          </Reveal>}

          <Stagger from="wipe" className="mt-7 space-y-3" delay={0.24} stagger={0.08}>
            {content.pillars.map((pillar, i) => (
              <StaggerItem key={i} className="flex items-start gap-3 rounded-xl border border-primary/10 bg-white/70 p-4">
                <ArrowUpRight size={17} className="mt-0.5 shrink-0 text-primary-strong" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-ink">{pillar.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate">{pillar.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        <Reveal delay={0.12} from="right" className="order-1 lg:order-2">
          <div className="relative">
            <div className="overflow-hidden rounded-3xl bg-white/70 shadow-card">
              <SmartImage
                src={content.image}
                alt={content.imageAlt}
                className="h-72 sm:h-96 lg:h-[30rem]"
                imgClassName="h-full w-full object-cover"
              />
            </div>
            {content.caption && (
              <div className="absolute -bottom-6 -left-4 rounded-2xl bg-primary px-5 py-4 text-white">
                <p className="text-xs font-bold text-white">{content.captionEyebrow}</p>
                <p className="mt-1 font-heading text-lg font-semibold">{content.caption}</p>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
