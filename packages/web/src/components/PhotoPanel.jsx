import ScienceArt from './ScienceArt.jsx'
import { Link } from './ui/SmartLink.jsx'
import { ArrowRight, Check } from 'lucide-react'
import Photo from './ui/Photo.jsx'
import { Reveal } from './home/motion.jsx'

/** A large photo with a solid text panel overlapping its edge. */
export default function PhotoPanel({ content, id, reverse = false, muted = false, art, children }) {
  const titleId = `${id}-title`
  return (
    <section id={id} className={`relative isolate overflow-clip scroll-mt-36 py-16 lg:py-24 ${muted ? 'bg-ice' : 'bg-white'}`} aria-labelledby={titleId}>
      {art && <ScienceArt kind={art} at="bottom-right" />}
      <div className="mx-auto max-w-7xl sm:px-6 lg:grid lg:grid-cols-12 lg:items-center lg:px-8">
        <Reveal from="photo" className={`depth overflow-hidden sm:rounded-3xl lg:row-start-1 ${reverse ? 'lg:col-span-8 lg:col-start-5' : 'lg:col-span-8 lg:col-start-1'}`}>
          <Photo
            src={content.image}
            alt={content.alt}
            sizes="(min-width: 1280px) 820px, 100vw"
            className="aspect-[3/2] w-full object-cover"
          />
        </Reveal>
        <Reveal delay={0.12} from={reverse ? 'left' : 'right'} className={`relative z-10 mx-4 -mt-10 rounded-3xl bg-primary-deeper glow-deep p-7 shadow-pop text-white sm:mx-8 sm:-mt-16 sm:p-10 lg:row-start-1 lg:mx-0 lg:mt-0 lg:p-12 ${
          reverse ? 'lg:col-span-6 lg:col-start-1' : 'lg:col-span-6 lg:col-start-7'
        }`}
        >
          {content.eyebrow && <p className="text-sm font-semibold text-azure">{content.eyebrow}</p>}
          <h2 id={titleId} className="mt-2 text-2xl font-semibold leading-snug text-balance sm:text-3xl">{content.title}</h2>
          <p className="mt-4 leading-relaxed text-white/85">{content.body}</p>
          {content.points?.length > 0 && (
            <ul className="mt-5 space-y-3">
              {content.points.map((point, i) => (
                <li key={i} className="flex items-start gap-3 text-[0.9375rem] leading-relaxed text-white/90">
                  <Check size={18} className="mt-0.5 shrink-0 text-azure" aria-hidden="true" /> {point}
                </li>
              ))}
            </ul>
          )}
          {children}
          {content.link && (
            <Link cta={content.link} className="sheen btn btn-md mt-7 btn-on-deep">
              {content.link.label} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </Reveal>
      </div>
    </section>
  )
}
