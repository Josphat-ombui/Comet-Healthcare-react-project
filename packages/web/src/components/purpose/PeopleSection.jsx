import ScienceArt from '../ScienceArt.jsx'
import { ArrowRight } from 'lucide-react'
import { Link } from '../ui/SmartLink.jsx'
import { useContent } from '../../context/ContentContext.jsx'
import { peopleGroups } from '../../lib/experts.js'
import People from '../people/People.jsx'
import { Reveal } from '../home/motion.jsx'

export default function PeopleSection({ content }) {
  const { leaders } = peopleGroups(useContent().site)

  return (
    <section id="people" className="relative isolate overflow-clip scroll-mt-36 bg-cream py-16 sm:py-20 lg:py-28" aria-labelledby="purpose-people-title">
      <ScienceArt kind="chlorpheniramine" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">{content.eyebrow}</span>
            <h2 id="purpose-people-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.7rem] text-balance">
              {content.title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate sm:text-[0.9375rem]">{content.lead}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <Link cta={content.link} className="tap group inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-primary-strong">
              {content.link.label}
              <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <People people={leaders} large className="mt-11" />
      </div>
    </section>
  )
}
