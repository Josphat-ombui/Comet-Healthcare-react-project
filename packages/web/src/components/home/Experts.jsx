import ScienceArt from '../ScienceArt.jsx'
import { Link } from '../ui/SmartLink.jsx'
import { ArrowRight, ArrowUpRight, CalendarDays } from 'lucide-react'
import { SmartImage } from '../ui/SmartImage.jsx'
import { Reveal, Stagger, StaggerItem } from './motion.jsx'
import { useExperts } from '../../lib/useExperts.js'

export default function Experts({ content }) {
  const { experts } = useExperts()

  return (
    <section className="isolate overflow-clip relative bg-white py-24 lg:py-28" aria-labelledby="experts-title">
      <ScienceArt kind="carbon" at="bottom-right" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">{content.eyebrow}</span>
            <h2 id="experts-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.7rem] text-balance">
              {content.title} <span className="text-gradient">{content.highlight}</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate">{content.lead}</p>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col items-start gap-4 sm:items-end">
            <Link cta={content.link} className="group inline-flex shrink-0 items-center gap-2 text-sm font-bold text-primary hover:text-primary-strong">
              {content.link.label}
              <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link cta={content.button} className="btn btn-primary btn-md group">
              <CalendarDays size={16} aria-hidden="true" />
              {content.button.label}
              <ArrowUpRight size={15} aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </Reveal>
        </div>

        <Stagger from="tilt" className="mt-14 grid gap-6 md:grid-cols-3" stagger={0.1}>
          {experts.slice(0, 3).map((expert) => (
            <StaggerItem key={expert.slug}>
              <Link
                to={`/experts/${expert.slug}`}
                className="lift lift-line group relative flex items-center gap-5 overflow-hidden border border-mist/80 bg-cream/50 p-5 transition-all duration-300 hover:border-primary/25 hover:bg-white hover:shadow-card-hover"
              >
                <SmartImage
                  src={expert.image}
                  alt={`Portrait of ${expert.name}`}
                  className="h-20 w-20 shrink-0 rounded-2xl"
                  imgClassName="h-full w-full object-cover"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-heading text-base font-semibold leading-snug text-ink group-hover:text-primary sm:text-lg">{expert.name}</span>
                  <span className="mt-1 block text-sm text-slate">{expert.title}</span>
                  {content.tag && (
                    <span className="mt-2.5 inline-flex items-center gap-1.5 bg-primary-50 px-2.5 py-1 text-xs font-bold text-primary">
                      <CalendarDays size={11} aria-hidden="true" /> {content.tag}
                    </span>
                  )}
                </span>
                <ArrowUpRight size={18} className="absolute right-4 top-4 text-primary/0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
