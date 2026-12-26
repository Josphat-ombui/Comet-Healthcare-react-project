import SceneArt from './SceneArt.jsx'
import ScienceArt from './ScienceArt.jsx'
import { Link } from './ui/SmartLink.jsx'
import { useCallback, useState } from 'react'
import { ArrowRight, Plus } from 'lucide-react'
import SectionHeading from './SectionHeading.jsx'
import Photo from './ui/Photo.jsx'
import { Reveal, Stagger, StaggerItem } from './home/motion.jsx'
import MedicineDetails from './engage/MedicineDetails.jsx'
import { moleculeIn } from '../lib/molecules.js'
import { useContent } from '../context/ContentContext.jsx'

/**
 * Real Comet packs. `compact` is the homepage teaser with a `link` to the full
 * list, where each card opens its details in a popup; the full card shows them.
 */
export default function ProductRange({ content, items, link, id = 'range', compact = false, muted = false, art }) {
  const titleId = `${id}-title`
  const { medicine } = useContent().site.popups
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  const quickLook = compact && medicine.visible
  return (
    <section id={id} className={`relative isolate overflow-clip scroll-mt-28 py-16 lg:py-24 ${muted ? 'bg-ice' : 'bg-white'}`} aria-labelledby={titleId}>
      {art && <ScienceArt kind={art} />}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading id={titleId} eyebrow={content.eyebrow} title={content.title} lead={content.lead} />
          {link && (
            <Link cta={link} className="link-underline shrink-0 py-2">
              {link.label} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </Reveal>
        <Stagger from="tilt" as="ul" stagger={0.07} aria-labelledby={titleId} className={`photo-row mt-10 ${compact ? 'photo-row-5' : ''}`}>
          {items.map((item, i) => (
            <StaggerItem as="li" key={i} className="flex">
              <div className="lift lift-line group relative flex w-full flex-col overflow-hidden rounded-2xl border border-mist bg-white hover:border-primary/25 hover:shadow-card-hover">
              <div className={`flex items-center justify-center bg-radial from-white from-35% to-primary-50 p-5 ${compact ? 'h-52' : 'h-64'}`}>
                <Photo src={item.image} alt={item.alt} sizes="(min-width: 640px) 320px, 70vw" className="max-h-full w-auto max-w-full object-contain mix-blend-multiply transition-transform duration-500 ease-out-strong group-hover:scale-108 group-hover:-rotate-2" />
              </div>
              <div className="flex-1 border-t border-mist p-5">
                <h3 className="text-lg font-semibold text-ink">{item.name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate">{item.generic}</p>
                {!compact && (
                  <dl className="mt-4 space-y-2.5 border-t border-mist pt-4 text-sm leading-relaxed">
                    {['use', 'form', 'pack', 'storage'].map((key) => item[key] && (
                      <div key={key} className="grid grid-cols-[4.5rem_1fr] gap-2">
                        <dt className="font-semibold text-ink">{content.labels[key]}</dt>
                        <dd className="text-slate">{item[key]}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {!compact && moleculeIn(item.generic) && <ScienceArt kind={moleculeIn(item.generic)} at="card" named />}
                {quickLook && (
                  // The button covers the whole card, so a tap anywhere opens it.
                  <button type="button" aria-haspopup="dialog" onClick={() => setOpen(item)} className="mt-3 inline-flex min-h-6 cursor-pointer items-center gap-1.5 text-sm font-semibold text-primary after:absolute after:inset-0">
                    <Plus size={15} aria-hidden="true" className="transition-transform duration-300 group-hover:rotate-90" /> {medicine.linkLabel}
                    <span className="sr-only">: {item.name}</span>
                  </button>
                )}
              </div>
              </div>
            </StaggerItem>
          ))}
          {!compact && content.more.title && (
            <StaggerItem as="li" className="flex flex-col justify-center rounded-2xl bg-primary-deeper glow-deep p-7 text-white">
              <SceneArt dark scene="medicines" className="mx-auto mb-7 w-full max-w-64" />
              <h3 className="text-2xl font-semibold">{content.more.title}</h3>
              <p className="mt-3 leading-relaxed text-white/85">{content.more.desc}</p>
              <Link cta={content.more.link} className="btn btn-md mt-6 self-start btn-on-deep">
                {content.more.link.label} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </StaggerItem>
          )}
        </Stagger>
        {!compact && <p className="mt-6 max-w-3xl text-sm leading-relaxed text-slate">{content.note}</p>}
      </div>
      {open && <MedicineDetails item={open} onClose={close} />}
    </section>
  )
}
