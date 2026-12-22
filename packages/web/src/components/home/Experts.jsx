import ScienceArt from '../ScienceArt.jsx'
import { Link } from '../ui/SmartLink.jsx'
import { ArrowRight, ArrowUpRight, CalendarDays } from 'lucide-react'
import People from '../people/People.jsx'
import { Reveal } from './motion.jsx'
import { useContent } from '../../context/ContentContext.jsx'
import { peopleGroups } from '../../lib/experts.js'

export default function Experts({ content }) {
  const { leaders } = peopleGroups(useContent().site)

  return (
    <section className="isolate overflow-clip relative bg-white py-16 sm:py-24 lg:py-28" aria-labelledby="experts-title">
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
          <Reveal delay={0.1} className="flex shrink-0 flex-col items-start gap-4 sm:items-end">
            <Link cta={content.link} className="tap group inline-flex shrink-0 items-center gap-2 text-sm font-bold text-primary hover:text-primary-strong">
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

        <People people={leaders} large className="mt-14" />
      </div>
    </section>
  )
}
