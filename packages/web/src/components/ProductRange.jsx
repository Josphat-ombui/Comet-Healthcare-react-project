import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import SectionHeading from './SectionHeading.jsx'
import Photo from './ui/Photo.jsx'
import { Reveal } from './home/motion.jsx'

/** Real Comet packs. `compact` is the homepage teaser; the full card adds pack details. */
export default function ProductRange({ content, id = 'range', compact = false, muted = false }) {
  const titleId = `${id}-title`
  return (
    <section id={id} className={`scroll-mt-28 py-16 lg:py-24 ${muted ? 'bg-ice' : 'bg-white'}`} aria-labelledby={titleId}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading id={titleId} eyebrow={content.eyebrow} title={content.title} lead={content.lead} />
          {compact && (
            <Link to="/products" className="link-underline shrink-0 py-2">
              See product details <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </Reveal>
        <ul aria-labelledby={titleId} className={`photo-row mt-10 ${compact ? 'photo-row-5' : ''}`}>
          {(content.items || []).map((item) => (
            <li key={item.name} className="flex flex-col border border-mist bg-white">
              <div className={`flex items-center justify-center bg-white p-5 ${compact ? 'h-52' : 'h-64'}`}>
                <Photo src={item.image} alt={item.alt} sizes="(min-width: 640px) 320px, 70vw" className="max-h-full w-auto max-w-full object-contain" />
              </div>
              <div className="flex-1 border-t border-mist p-5">
                <h3 className="text-lg font-semibold text-ink">{item.name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate">{item.generic}</p>
                {!compact && (
                  <dl className="mt-4 space-y-2.5 border-t border-mist pt-4 text-sm leading-relaxed">
                    {[['Use', item.use], ['Form', item.form], ['Pack', item.pack], ['Storage', item.storage]].map(([term, value]) => value && (
                      <div key={term} className="grid grid-cols-[4.5rem_1fr] gap-2">
                        <dt className="font-semibold text-ink">{term}</dt>
                        <dd className="text-slate">{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </li>
          ))}
          {!compact && (
            <li className="flex flex-col justify-center bg-primary-deeper p-7 text-white">
              <h3 className="text-2xl font-semibold">Looking for something else?</h3>
              <p className="mt-3 leading-relaxed text-white/85">Ask for the catalogue to see the full list, pack sizes and prices.</p>
              <a href="#catalogue" className="btn btn-md mt-6 self-start bg-white text-primary-deeper hover:bg-primary-100">
                Request the catalogue <ArrowRight size={16} aria-hidden="true" />
              </a>
            </li>
          )}
        </ul>
        {!compact && <p className="mt-6 max-w-3xl text-sm leading-relaxed text-slate">{content.note}</p>}
      </div>
    </section>
  )
}
