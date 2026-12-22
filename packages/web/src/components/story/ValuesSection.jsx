import ScienceArt from '../ScienceArt.jsx'
import { Icon } from '../../lib/icons.jsx'
import { Reveal, Stagger, StaggerItem } from '../home/motion.jsx'

export default function ValuesSection({ content }) {
  return (
    <section id="values" className="overflow-clip relative isolate scroll-mt-36 bg-primary-deeper dots py-16 sm:py-20 lg:py-28" aria-labelledby="values-title">
      <ScienceArt kind="trimethoprim" dark />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          {content.eyebrow && (
            <span className="glass inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white shadow-card">
              {content.eyebrow}
            </span>
          )}
          <h2 id="values-title" className="mt-6 font-heading text-3xl font-semibold leading-[1.14] tracking-tight text-white sm:text-4xl lg:text-[2.65rem] text-balance">
            {content.title}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/80">{content.lead}</p>
        </Reveal>

        <Stagger from="flip" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5" delay={0.1} stagger={0.08}>
          {content.items.map((item, i) => (
            <StaggerItem key={i} className="group h-full">
              <div className="glass h-full rounded-2xl border border-white/15 p-5 transition-all duration-300 motion-safe:group-hover:-translate-y-1 group-hover:bg-white/15">
                <div className="flex items-center justify-between">
                  <span className="icon-tile flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/25">
                    <Icon name={item.icon} size={20} aria-hidden="true" />
                  </span>
                  <span className="font-heading text-xs font-semibold text-white/80">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="mt-5 font-heading text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/75">{item.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
