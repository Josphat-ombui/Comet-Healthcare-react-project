import ScienceArt from '../ScienceArt.jsx'
import { ArrowRight } from 'lucide-react'
import { Link } from '../ui/SmartLink.jsx'
import { Reveal } from '../home/motion.jsx'
import { useContent } from '../../context/ContentContext.jsx'
import { peopleGroups } from '../../lib/experts.js'
import People from '../people/People.jsx'

export default function Leadership({ content }) {
  const { leaders } = peopleGroups(useContent().site)

  return (
    <section className="isolate overflow-clip relative bg-white py-16 sm:py-20 lg:py-28" aria-labelledby="expert-leadership-title">
      <ScienceArt kind="lattice" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="eyebrow justify-center">{content.eyebrow}</span>
          <h2 id="expert-leadership-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.7rem] text-balance">
            {content.title}
          </h2>
          <p className="mx-auto mt-5 max-w-3xl text-sm leading-relaxed text-slate sm:text-[0.9375rem]">{content.lead}</p>
        </Reveal>

        <People people={leaders} large className="mt-12" />

        <Reveal delay={0.15} className="mt-10 text-center">
          <Link cta={content.link} className="tap group inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-primary-strong">
            {content.link.label}
            <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
