import ScienceArt from '../ScienceArt.jsx'
import { Check, Minus, ArrowRight } from 'lucide-react'
import { Link } from '../ui/SmartLink.jsx'
import { Reveal, Stagger, StaggerItem } from './motion.jsx'

export default function WhyChooseUs({ content }) {
  const { compare } = content
  return (
    <section id="why-us" className="isolate overflow-clip relative bg-white py-16 sm:py-24 lg:py-32" aria-labelledby="why-title">
      <ScienceArt kind="helix" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          {/* Copy */}
          <Reveal from="left">
            <span className="eyebrow">{content.eyebrow}</span>
            <h2 id="why-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.9rem] text-balance">
              {content.title} <span className="text-gradient">{content.highlight}</span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate">
              {content.lead}
            </p>

            <Stagger from="wipe" className="mt-9 space-y-4" stagger={0.08}>
              {content.items.map((benefit, i) => (
                <StaggerItem key={i}>
                  <div className="flex gap-4">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary">
                      <Check size={16} strokeWidth={3} aria-hidden="true" />
                    </span>
                    <div>
                      <div className="font-heading text-base font-bold text-ink">{benefit.title}</div>
                      <p className="mt-1 text-sm leading-relaxed text-slate">{benefit.desc}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>

            <div className="mt-9 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <Link cta={content.primary} className="tap group inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-primary-strong">
                {content.primary.label}
                <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link cta={content.secondary} className="btn btn-primary btn-md group">
                {content.secondary.label}
                <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>

          {/* Comparison card */}
          <Reveal delay={0.15} from="right">
            <div className="relative">
              <div className="relative overflow-hidden rounded-3xl border border-mist bg-white shadow-card-hover">
                {/* Header */}
                <div className="relative overflow-hidden border-b border-primary/20 bg-blue-deep glow-deep px-6 py-7 sm:px-8">
                  <div className="relative">
                    <span className="text-xs font-bold text-azure">{compare.eyebrow}</span>
                    <h3 className="mt-2 font-heading text-2xl font-semibold text-white">{compare.title}</h3>
                    <p className="mt-1.5 text-sm text-white/70">{compare.lead}</p>
                  </div>
                </div>

                {/* Table */}
                <div className="px-4 py-3 sm:px-6 sm:py-4">
                  <div className="grid grid-cols-2 gap-x-3 gap-y-2 border-b border-mist py-2.5 sm:grid-cols-[1fr_1.15fr_1fr] sm:px-3 text-xs font-bold text-slate">
                    <span className="hidden sm:block">{compare.areaLabel}</span>
                    <span className="text-primary">{compare.cometLabel}</span>
                    <span>{compare.otherLabel}</span>
                  </div>
                  {compare.rows.map((row, i) => (
                    <div key={i} className="grid grid-cols-2 items-start gap-x-3 gap-y-2 border-b border-mist/70 py-4 text-sm transition-colors last:border-0 hover:bg-primary-50/60 sm:rounded-xl sm:grid-cols-[1fr_1.15fr_1fr] sm:px-3">
                      <span className="col-span-2 font-bold leading-snug text-ink sm:col-span-1">{row.feature}</span>
                      <span className="flex items-start gap-1.5 font-semibold leading-snug text-primary">
                        <Check size={14} strokeWidth={3} className="mt-0.5 shrink-0" aria-hidden="true" />
                        {row.comet}
                      </span>
                      <span className="flex items-start gap-1.5 leading-snug text-slate">
                        <Minus size={13} className="mt-0.5 shrink-0 text-slate/50" aria-hidden="true" />
                        {row.other}
                      </span>
                    </div>
                  ))}
                </div>

                {compare.note && <p className="border-t border-mist bg-cream/60 px-7 py-4 text-xs leading-relaxed text-slate">{compare.note}</p>}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
