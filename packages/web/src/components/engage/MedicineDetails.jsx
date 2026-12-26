import { ArrowRight } from 'lucide-react'
import { useContent } from '../../context/ContentContext.jsx'
import Popup from '../ui/Popup.jsx'
import Photo from '../ui/Photo.jsx'
import ScienceArt from '../art/ScienceArt.jsx'
import { moleculeIn } from '../../lib/molecules.js'
import { Link } from '../ui/SmartLink.jsx'

/** A quick look at one medicine, opened from its card. */
export default function MedicineDetails({ item, onClose }) {
  const { popups, products } = useContent().site
  const { labels } = products.range
  const molecule = moleculeIn(item.generic)
  const { note, primary, secondary } = popups.medicine
  return (
    <Popup onClose={onClose} labelledBy="medicine-title" className="max-w-3xl">
      <div className="grid sm:grid-cols-2 low:grid-cols-2">
        <div className="flex h-52 items-center justify-center border-b border-mist p-6 sm:h-auto sm:min-h-80 sm:border-b-0 sm:border-r">
          <Photo src={item.image} alt={item.alt} eager sizes="(min-width: 640px) 380px, 90vw" className="max-h-full w-auto max-w-full object-contain sm:max-h-80" />
        </div>
        <div className="intro p-6 sm:p-8 sm:pt-14">
          <h2 id="medicine-title" className="text-2xl font-semibold text-ink">{item.name}</h2>
          <p className="mt-1 text-slate">{item.generic}</p>
          <dl className="mt-5 divide-y divide-mist border-y border-mist text-sm leading-relaxed">
            {['use', 'form', 'pack', 'storage'].map((key) => item[key] && (
              <div key={key} className="grid grid-cols-[5rem_1fr] gap-3 py-2.5">
                <dt className="font-semibold text-ink">{labels[key]}</dt>
                <dd className="text-slate">{item[key]}</dd>
              </div>
            ))}
          </dl>
          {molecule && <ScienceArt kind={molecule} named className="mt-6 w-3/5" />}
          <div>
            {note && <p className="mt-4 text-xs leading-relaxed text-slate">{note}</p>}
            <div className="mt-5 flex flex-col gap-3">
              <Link cta={primary} className="btn btn-md btn-primary">{primary.label} <ArrowRight size={16} aria-hidden="true" /></Link>
              <Link cta={secondary} className="btn btn-md btn-outline">{secondary.label}</Link>
            </div>
          </div>
        </div>
      </div>
    </Popup>
  )
}
