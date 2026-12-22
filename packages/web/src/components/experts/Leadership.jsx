import ScienceArt from '../ScienceArt.jsx'
import { ArrowRight, BadgeCheck, Mail, Phone } from 'lucide-react'
import { Link } from '../ui/SmartLink.jsx'
import { Reveal, Stagger, StaggerItem } from '../home/motion.jsx'
import { contactHref } from '../../lib/site.js'
import Photo from '../ui/Photo.jsx'

export default function Leadership({ content }) {
  return (
    <section className="isolate overflow-clip relative bg-white py-20 lg:py-28" aria-labelledby="expert-leadership-title">
      <ScienceArt kind="lattice" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="eyebrow justify-center">{content.eyebrow}</span>
          <h2 id="expert-leadership-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.7rem] text-balance">
            {content.title}
          </h2>
          <p className="mx-auto mt-5 max-w-3xl text-sm leading-relaxed text-slate sm:text-[15px]">{content.lead}</p>
        </Reveal>

        <Stagger from="hex" className="photo-row photo-row-3 mt-12" stagger={0.1}>
          {content.members.map((member, i) => (
            <StaggerItem key={i}>
              <article className="lift lift-line group flex h-full flex-col overflow-hidden border border-mist/90 bg-cream/50 shadow-card transition-all duration-300 hover:border-primary/25 hover:bg-white hover:shadow-card-hover">
                <div className={`relative h-72 overflow-hidden ${member.wholePhoto ? 'bg-gradient-to-br from-primary-50 via-white to-primary-100' : 'bg-primary-50'}`}>
                  <Photo
                    src={member.image}
                    alt={`Portrait of ${member.name}`}
                    sizes="(min-width: 1024px) 400px, 82vw"
                    className={`h-full w-full transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06] ${
                      member.wholePhoto ? 'object-contain object-bottom p-3' : 'object-cover object-top'
                    }`}
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/85 to-transparent" aria-hidden="true" />
                  {content.badge && (
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 border border-white/70 bg-white px-3 py-1.5 text-xs font-bold text-primary shadow-card">
                      <BadgeCheck size={13} aria-hidden="true" /> {content.badge}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <h3 className="font-heading text-xl font-semibold leading-snug text-ink">{member.name}</h3>
                  <p className="mt-1.5 text-sm font-semibold text-primary">{member.role}</p>
                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate">
                    <p>{member.bio}</p>
                    <p>{member.bioMore}</p>
                  </div>
                  <div className="mt-auto space-y-2 border-t border-mist/70 pt-5">
                    {member.email && <a
                      href={`mailto:${member.email}`}
                      className="flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary-strong"
                    >
                      <Mail size={14} aria-hidden="true" /> {member.email}
                    </a>}
                    {member.phone && (
                      <a
                        href={contactHref(member.phone)}
                        className="flex items-center gap-2 text-sm font-semibold text-slate transition-colors hover:text-primary"
                      >
                        <Phone size={14} aria-hidden="true" /> {member.phone}
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={0.15} className="mt-10 text-center">
          <Link cta={content.link} className="group inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-primary-strong">
            {content.link.label}
            <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
