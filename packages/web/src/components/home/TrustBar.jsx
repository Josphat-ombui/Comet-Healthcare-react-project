import { Link } from '../ui/SmartLink.jsx'
import { ArrowRight } from 'lucide-react'
import { Icon } from '../../lib/icons.jsx'
import SceneArt from '../SceneArt.jsx'
import { Reveal, Stagger, StaggerItem } from './motion.jsx'

export default function TrustBar({ content }) {
  return (
    <section id="at-a-glance" className="relative overflow-hidden border-b border-mist bg-white" aria-labelledby="trust-title">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <Reveal className="mb-9 text-center">
          <p id="trust-title" className="eyebrow justify-center">{content.eyebrow}</p>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate sm:text-base">
            {content.lead}
          </p>
        </Reveal>

        {/* From the mixing tank to the pharmacy. A phone shows the middle of the line. */}
        <SceneArt scene="line" fill className="scene-fill mx-auto mb-8 h-36 max-w-5xl sm:aspect-5/1 sm:h-auto" />

        <Stagger from="flip" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" stagger={0.08}>
          {content.items.map((item, i) => (
            <StaggerItem key={i}>
              <div className="lift lift-line group relative h-full overflow-hidden rounded-2xl border border-mist/80 bg-cream/70 p-3.5 py-5 text-center transition-all duration-300 hover:border-primary/30 hover:bg-white hover:shadow-card sm:p-6">
                <div className="icon-tile mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary transition-all duration-300 group-hover:bg-gradient-to-br group-hover:from-primary group-hover:to-primary-strong group-hover:text-white group-hover:shadow-glow">
                  <Icon name={item.icon} size={22} aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-heading text-base font-bold text-ink sm:text-lg">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate">{item.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={0.2} className="mt-10 flex flex-col items-center gap-5 border-t border-mist/80 pt-8 lg:flex-row lg:justify-between">
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2.5 lg:justify-start">
            <span className="text-xs font-bold text-slate">{content.partnersLabel}</span>
            {content.partners.map((name, i) => (
              <span key={i} className="font-heading text-sm font-semibold text-slate rounded-full bg-cream px-3.5 py-1.5 inset-ring inset-ring-mist transition-colors hover:text-primary">
                {name}
              </span>
            ))}
          </div>
          <Link cta={content.link} className="tap group inline-flex shrink-0 items-center gap-2 text-sm font-bold text-primary hover:text-primary-strong">
            {content.link.label}
            <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
