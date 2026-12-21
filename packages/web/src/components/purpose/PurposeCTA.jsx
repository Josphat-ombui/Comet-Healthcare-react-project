import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, ShieldCheck, Sparkles } from 'lucide-react'
import { purposeRelatedLinks } from '../../lib/navigation.js'
import { Reveal, Stagger, StaggerItem } from '../home/motion.jsx'

export default function PurposeCTA({ content }) {
  return (
    <section id="next" className="relative isolate scroll-mt-36 overflow-hidden bg-primary-deeper py-20 lg:py-24" aria-labelledby="purpose-cta-title">
      <div className="absolute inset-0 -z-20" aria-hidden="true">
        <img src={content.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover opacity-20 brightness-125" />
      </div>

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <Reveal>
          <span className="glass inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white shadow-card">
            <Sparkles size={13} aria-hidden="true" /> {content.eyebrow}
          </span>
        </Reveal>

        <Reveal delay={0.08}>
          <h2 id="purpose-cta-title" className="mt-7 font-heading text-3xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl text-balance">
            {content.title}
          </h2>
        </Reveal>

        <Reveal delay={0.16}>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
            {content.body}
          </p>
        </Reveal>

        <Reveal delay={0.24}>
          <div className="mt-9 flex flex-col justify-center gap-3.5 sm:flex-row">
            <Link
              to={content.primary.to}
              className="group inline-flex items-center justify-center gap-2 bg-white px-8 py-4 text-sm font-bold text-primary transition-all duration-300 hover:bg-primary-50"
            >
              {content.primary.label}
              <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link to={content.secondary.to} className="btn btn-outline-light btn-lg !px-8">
              <CalendarDays size={18} aria-hidden="true" /> {content.secondary.label}
            </Link>
          </div>
          <Link
            to={content.tertiary.to}
            className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white/80 transition-colors hover:text-white"
          >
            {content.tertiary.label}
            <ArrowRight size={15} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <Reveal delay={0.28}>
          <div className="mx-auto mt-10 max-w-3xl border-t border-white/15 pt-7">
            <p className="text-xs font-bold text-white/60">Continue exploring</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              {purposeRelatedLinks.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="glass inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white/80 transition-all duration-200 hover:bg-white/15 hover:text-white"
                >
                  {item.name}
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </Reveal>

        <Stagger className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3" delay={0.3} stagger={0.08}>
          {content.assurances.map((item) => (
            <StaggerItem key={item} className="flex items-center gap-2 text-xs font-semibold text-white/75">
              <ShieldCheck size={15} className="text-white" aria-hidden="true" />
              {item}
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
