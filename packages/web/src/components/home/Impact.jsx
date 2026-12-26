import ScienceArt from '../ScienceArt.jsx'
import { Link } from '../ui/SmartLink.jsx'
import { ArrowRight, Quote, Star } from 'lucide-react'
import { Icon } from '../../lib/icons.jsx'
import StatValue from '../ui/StatValue.jsx'
import SceneArt from '../SceneArt.jsx'
import { Reveal, Stagger, StaggerItem } from './motion.jsx'

export default function Impact({ content }) {
  const { story } = content
  const stars = Math.min(5, Math.round(Number(story.rating)) || 0)

  return (
    <section id="impact" className="overflow-clip relative isolate bg-blue-field py-16 sm:py-24 lg:py-32" aria-labelledby="impact-title">
      <ScienceArt kind="chlorpheniramine" at="top-left" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <SceneArt scene="care" className="mx-auto mb-5 w-52 sm:w-60" />
          <span className="eyebrow justify-center">{content.eyebrow}</span>
          <h2 id="impact-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.9rem] text-balance">
            {content.title} <span className="text-gradient">{content.highlight}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate">
            {content.lead}
          </p>
          <Link cta={content.link} className="tap group mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-primary-strong">
            {content.link.label}
            <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <Stagger className="mt-16 grid gap-10 sm:grid-cols-3 sm:gap-6" stagger={0.12}>
          {content.stats.map((stat, i) => (
            <StaggerItem key={i}>
              <div className="relative text-center sm:text-left">
                {i > 0 && <span className="absolute -left-3 top-2 hidden h-16 w-px bg-primary/15 sm:block" aria-hidden="true" />}
                <div className="font-heading text-6xl font-semibold leading-none tracking-tight text-gradient sm:text-7xl">
                  <StatValue value={stat.value} />
                </div>
                <div className="mt-4 text-base font-bold text-ink">{stat.label}</div>
                <p className="mx-auto mt-1.5 max-w-[15rem] text-sm leading-relaxed text-slate sm:mx-0">{stat.detail}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={0.15} from="zoom" className="mt-20">
          <div className="relative overflow-hidden rounded-3xl border border-primary/10 bg-white p-7 shadow-card sm:p-10">
            <div className="relative grid gap-9 lg:grid-cols-5 lg:items-center lg:gap-12">
              {/* Story */}
              {story.quote && <figure className="lg:col-span-3">
                <Quote size={30} className="text-primary-strong" aria-hidden="true" />
                <blockquote className="mt-3 font-heading text-xl font-bold leading-relaxed text-ink sm:text-2xl">
                  “{story.quote}”
                </blockquote>
                <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-primary/10 pt-5">
                  <span>
                    <span className="block text-sm font-bold text-ink">{story.name}</span>
                    <span className="block text-xs text-slate">{story.role}</span>
                  </span>
                  {stars > 0 && (
                    <span className="flex gap-0.5" role="img" aria-label={`${stars} out of 5 stars`}>
                      {Array.from({ length: stars }).map((_, s) => (
                        <Star key={s} size={15} className="fill-primary-strong text-primary-strong" aria-hidden="true" />
                      ))}
                    </span>
                  )}
                </figcaption>
              </figure>}

              {/* Achievements */}
              <div className="grid gap-3 sm:grid-cols-3 lg:col-span-2 lg:grid-cols-1">
                {content.points.map(({ icon, title, desc }, i) => (
                  <div key={i} className="flex items-center gap-4 rounded-2xl border border-primary/10 bg-white p-4 transition-[translate,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-card">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary">
                      <Icon name={icon} size={19} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-ink">{title}</span>
                      <span className="block text-xs text-slate">{desc}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
