import ScienceArt from '../ScienceArt.jsx'
import { Link } from '../ui/SmartLink.jsx'
import { ArrowRight, CalendarDays, ShieldCheck } from 'lucide-react'
import { Reveal, Stagger, StaggerItem } from '../home/motion.jsx'
import Photo from '../ui/Photo.jsx'

export default function ExpertCTA({ content }) {
  return (
    <section className="overflow-clip relative isolate bg-primary-deeper py-16 sm:py-20 lg:py-24" aria-labelledby="expert-cta-title">
      <ScienceArt kind="cetirizine" dark />
      <div className="absolute inset-0 -z-20" aria-hidden="true">
        <Photo src={content.image} className="h-full w-full object-cover opacity-20 brightness-125" />
      </div>

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <Reveal>
          {content.eyebrow && <span className="glass inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white shadow-card">
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            {content.eyebrow}
          </span>}
        </Reveal>

        <Reveal delay={0.08}>
          <h2 id="expert-cta-title" className="mt-7 font-heading text-3xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl text-balance">
            {content.title}
          </h2>
        </Reveal>

        <Reveal delay={0.16}>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">{content.body}</p>
        </Reveal>

        <Reveal delay={0.24}>
          <div className="mt-9 flex flex-col justify-center gap-3.5 sm:flex-row">
            <Link
              cta={content.primary}
              className="group inline-flex items-center justify-center gap-2 bg-white px-8 py-4 text-sm font-bold text-primary transition-all duration-300 hover:bg-primary-50"
            >
              {content.primary.label}
              <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              cta={content.secondary}
              className="btn btn-outline-light btn-lg !px-8"
            >
              <CalendarDays size={18} aria-hidden="true" /> {content.secondary.label}
            </Link>
          </div>
        </Reveal>

        <Stagger className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3" delay={0.3} stagger={0.08}>
          {content.assurances.map((item, i) => (
            <StaggerItem key={i} className="flex items-center gap-2 text-xs font-semibold text-white/75">
              <ShieldCheck size={15} className="text-white" aria-hidden="true" />
              {item}
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
