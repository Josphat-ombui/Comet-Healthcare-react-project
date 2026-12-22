import ScienceArt from '../ScienceArt.jsx'
import { Icon } from '../../lib/icons.jsx'
import { Reveal, Stagger, StaggerItem } from '../home/motion.jsx'
import Photo from '../ui/Photo.jsx'

export default function HowWeWork({ content }) {
  return (
    <section className="isolate overflow-clip relative bg-white py-16 sm:py-20 lg:py-28" aria-labelledby="expert-how-title">
      <ScienceArt kind="glass" at="bottom-left" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">{content.eyebrow}</span>
            <h2 id="expert-how-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.7rem] text-balance">
              {content.title}
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="max-w-xl lg:text-right">
            <p className="text-sm leading-relaxed text-slate sm:text-[0.9375rem]">{content.lead}</p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-12 lg:gap-10">
          {/* Photo column */}
          <div className="space-y-4 lg:col-span-4">
            {content.photos.map((photo, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className={`group relative overflow-hidden bg-primary-50 shadow-card ${i === 0 ? 'h-64 sm:h-72' : 'h-48 sm:h-52'}`}>
                  <Photo
                    src={photo.image}
                    alt={photo.alt}
                    sizes="(min-width: 1024px) 400px, 100vw"
                    className="h-full w-full object-cover brightness-[1.08] transition-transform duration-[1400ms] ease-out group-hover:scale-110"
                  />
                  {photo.caption && (
                    <div className="absolute inset-x-4 bottom-4 rounded-xl border border-white/60 bg-white px-4 py-3">
                      <p className="font-heading text-sm font-semibold text-ink">{photo.caption}</p>
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>

          {/* Principles */}
          <Stagger from="flip" className="grid gap-4 sm:grid-cols-2 lg:col-span-8" stagger={0.07}>
            {content.items.map((item, i) => (
              <StaggerItem key={i}>
                <div className="lift lift-line group relative h-full overflow-hidden rounded-2xl border border-mist/90 bg-cream/60 p-5 transition-all duration-300 hover:border-primary/25 hover:bg-white hover:shadow-card-hover sm:p-6">
                  <div className="absolute inset-x-0 top-0 h-[3px] bg-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
                  <div className="flex items-start gap-4">
                    <span className="icon-tile flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                      <Icon name={item.icon} size={20} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-heading text-base font-semibold leading-snug text-ink sm:text-lg">{item.title}</h3>
                        <span className="font-heading text-xs font-semibold text-primary">{String(i + 1).padStart(2, '0')}</span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate sm:text-sm">{item.body}</p>
                    </div>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  )
}
