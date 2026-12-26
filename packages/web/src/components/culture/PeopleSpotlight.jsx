import ScienceArt from '../ScienceArt.jsx'
import { Link } from '../ui/SmartLink.jsx'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '../home/motion.jsx'
import People from '../people/People.jsx'
import { useContent } from '../../context/ContentContext.jsx'
import { publicExperts } from '../../lib/experts.js'

export default function PeopleSpotlight({ content }) {
  const everyone = publicExperts(useContent().site)
  const people = content.members.map((member) => everyone.find((person) => person.slug === member.person)).filter(Boolean)
  const quotes = Object.fromEntries(content.members.map((member) => [member.person, member.quote]))

  return (
    <section id="people" className="isolate overflow-clip relative scroll-mt-36 bg-cream py-16 sm:py-20 lg:py-28" aria-labelledby="culture-people-title">
      <ScienceArt kind="carbon" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-3xl">
          <span className="eyebrow">{content.eyebrow}</span>
          <h2 id="culture-people-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.14] tracking-tight text-ink sm:text-4xl lg:text-[2.7rem] text-balance">
            {content.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate">{content.lead}</p>
        </Reveal>

        <People people={people} quotes={quotes} className="mt-12" />

        <Reveal delay={0.12}>
          <div className="mt-10 flex justify-center">
            <Link
              cta={content.link}
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:bg-primary-strong"
            >
              {content.link.label}
              <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
