import ScienceArt from '../ScienceArt.jsx'
import { Link } from '../ui/SmartLink.jsx'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import SceneArt from '../SceneArt.jsx'
import { Reveal, Stagger, StaggerItem } from './motion.jsx'
import Photo from '../ui/Photo.jsx'

export default function Innovations({ content }) {
  return (
    <section id="innovations" className="isolate overflow-clip relative bg-cream py-16 sm:py-24 lg:py-32" aria-labelledby="innovations-title">
      <ScienceArt kind="cetirizine" quiet />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">{content.eyebrow}</span>
            <h2 id="innovations-title" className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.9rem] text-balance">
              {content.title} <span className="text-gradient">{content.highlight}</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="shrink-0">
            <Link cta={content.link} className="tap group inline-flex shrink-0 items-center gap-2 text-sm font-bold text-primary hover:text-primary-strong">
              {content.link.label}
              <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <Stagger from="hex" className="photo-row photo-row-3 mt-10 lg:mt-14" stagger={0.11}>
          {content.items.map((item, i) => (
            <StaggerItem key={i} from="photo">
              <Link
                to={item.to}
                className="lift lift-line group relative block h-full overflow-hidden rounded-2xl border border-mist/80 bg-white shadow-card transition-all duration-500 hover:shadow-card-hover"
              >
                <div className="relative aspect-[4/3.1] overflow-hidden">
                  <Photo
                    src={item.image}
                    alt={item.alt}
                    sizes="(min-width: 1024px) 400px, 82vw"
                    className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary-deeper/70 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-90" aria-hidden="true" />
                  {item.category && (
                    <span className="absolute left-5 top-5 rounded-full bg-primary-deeper px-3.5 py-1.5 text-xs font-bold text-white">
                      {item.category}
                    </span>
                  )}
                  <span className="absolute right-5 top-5 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-white text-primary opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </span>
                </div>
                <div className="p-6 sm:p-7">
                  <h3 className="font-heading text-lg font-semibold text-ink sm:text-xl">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate">{item.desc}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary">
                    {content.linkLabel}
                    <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={0.2} className="mt-12 flex flex-col gap-5 rounded-3xl border border-primary/15 bg-white p-6 shadow-card sm:p-8 md:flex-row md:items-center lg:gap-8 lg:items-center lg:justify-between">
          <SceneArt scene="calendar" className="-my-3 hidden w-36 shrink-0 sm:block" />
          <div className="flex-1">
            <span className="eyebrow-line">{content.noteEyebrow}</span>
            <p className="mt-3 max-w-xl font-heading text-lg font-semibold leading-snug text-ink sm:text-xl">
              {content.note}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Link cta={content.primary} className="btn btn-primary btn-md group">
              {content.primary.label}
              <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link cta={content.secondary} className="btn btn-outline btn-md">
              {content.secondary.label}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
