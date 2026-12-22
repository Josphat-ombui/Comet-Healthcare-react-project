import ScienceArt from '../ScienceArt.jsx'
import { Link } from '../ui/SmartLink.jsx'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Reveal, Stagger, StaggerItem } from '../home/motion.jsx'
import Photo from '../ui/Photo.jsx'

export default function PeopleSpotlight({ content }) {
  return (
    <section id="people" className="isolate overflow-clip relative scroll-mt-36 bg-cream py-20 lg:py-28" aria-labelledby="culture-people-title">
      <ScienceArt kind="carbon" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-3xl">
          <span className="eyebrow">{content.eyebrow}</span>
          <h2 id="culture-people-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.14] tracking-tight text-ink sm:text-4xl lg:text-[2.7rem] text-balance">
            {content.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate">{content.lead}</p>
        </Reveal>

        <Stagger from="hex" className="photo-row photo-row-4 mt-12" delay={0.1} stagger={0.08}>
          {content.members.map((member, i) => (
            <StaggerItem key={i} className="group h-full">
              <Link
                to={member.to}
                className="lift lift-line block h-full overflow-hidden border border-primary/10 bg-white transition-all duration-300 hover:shadow-card"
              >
                <div className="relative h-64 overflow-hidden bg-primary-50">
                  <Photo
                    src={member.image}
                    alt={member.name}
                    sizes="320px"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-primary shadow-card">
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-xs font-bold text-primary">{member.role}</p>
                  <h3 className="mt-2 font-heading text-lg font-semibold text-ink">{member.name}</h3>
                  {member.quote && <p className="mt-3 border-t border-mist/80 pt-3 text-sm italic leading-relaxed text-slate">“{member.quote}”</p>}
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={0.12}>
          <div className="mt-10 flex justify-center">
            <Link
              cta={content.link}
              className="group inline-flex items-center gap-2 bg-primary px-7 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:bg-primary-strong"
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
