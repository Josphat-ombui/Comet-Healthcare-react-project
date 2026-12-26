import { useCallback, useState } from 'react'
import { useContent } from '../context/ContentContext.jsx'
import { moleculeIn } from '../lib/molecules.js'
import ScienceArt from './art/ScienceArt.jsx'
import MedicineDetails from './engage/MedicineDetails.jsx'
import Button from './ui/Button.jsx'
import { Block, Head, wrap } from './ui/Layout.jsx'
import Photo from './ui/Photo.jsx'

/** The homepage teaser: the packs stand together on one shelf, and each opens its details in a popup. */
function Shelf({ items, titleId }) {
  const { medicine } = useContent().site.popups
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  return (
    <>
      <ul aria-labelledby={titleId} className="shelf mt-10 lg:mt-14">
        {items.map((item, i) => (
          <li key={i} className="group relative flex flex-col">
            <div className="flex h-64 items-end border-b-[6px] border-ink px-4 sm:h-72 lg:h-80">
              <Photo src={item.image} alt={item.alt} sizes="(min-width: 640px) 320px, 60vw" className="mx-auto max-h-[92%] w-auto max-w-full object-contain object-bottom mix-blend-multiply transition-transform duration-500 ease-out-strong group-hover:-translate-y-2" />
            </div>
            <div className="pr-6 pt-4">
              <h3 className="text-xl font-semibold">{item.name}</h3>
              <p className="soft mt-1 text-[0.9375rem] leading-snug">{item.generic}</p>
              {medicine.visible && (
                // The button covers the whole pack, so a tap anywhere opens it.
                <button type="button" aria-haspopup="dialog" onClick={() => setOpen(item)} className="mt-3 inline-flex min-h-6 cursor-pointer items-center text-[0.9375rem] font-semibold underline decoration-primary decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:text-primary">
                  {medicine.linkLabel}<span className="sr-only">: {item.name}</span>
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {open && <MedicineDetails item={open} onClose={close} />}
    </>
  )
}

/** The products page: every medicine as a line of a catalogue, with what is printed on its pack. */
function Catalogue({ content, items, titleId }) {
  return (
    <>
      <ul aria-labelledby={titleId} className="mt-10 divide-y divide-mist border-y border-mist lg:mt-14">
        {items.map((item, i) => (
          <li key={i} className="grid items-start gap-x-8 gap-y-6 py-8 sm:grid-cols-[13rem_1fr] lg:grid-cols-12 lg:py-10">
            <div className="flex h-56 items-center bg-ice p-5 sm:h-52 lg:col-span-3 lg:h-60">
              <Photo src={item.image} alt={item.alt} sizes="320px" className="mx-auto max-h-full w-auto max-w-full object-contain mix-blend-multiply" />
            </div>
            <div className="lg:col-span-9 lg:grid lg:grid-cols-9 lg:gap-x-8">
              <div className="lg:col-span-4">
                <h3 className="text-2xl font-semibold sm:text-3xl">{item.name}</h3>
                <p className="soft mt-1.5 text-lg leading-snug">{item.generic}</p>
                {moleculeIn(item.generic) && <ScienceArt kind={moleculeIn(item.generic)} named className="mt-6 w-1/2 min-w-44 sm:w-2/5 lg:w-3/5" />}
              </div>
              <dl className="mt-5 space-y-2.5 leading-snug lg:col-span-5 lg:mt-1.5">
                {['use', 'form', 'pack', 'storage'].map((key) => item[key] && (
                  <div key={key} className="grid grid-cols-[5.5rem_1fr] gap-3">
                    <dt className="soft">{content.labels[key]}</dt>
                    <dd>{item[key]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </li>
        ))}
      </ul>
      <p className="soft mt-5 max-w-3xl text-[0.9375rem] leading-relaxed">{content.note}</p>
      {content.more.title && (
        <div className="on-dark mt-12 flex flex-col gap-x-8 gap-y-6 bg-primary-deeper p-6 text-white sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-2xl font-semibold sm:text-3xl">{content.more.title}</h3>
            <p className="soft mt-2 max-w-xl text-lg leading-relaxed">{content.more.desc}</p>
          </div>
          <Button cta={content.more.link} variant="onDeep" size="lg" className="shrink-0">{content.more.link.label}</Button>
        </div>
      )}
    </>
  )
}

/** Real Comet packs. `compact` is the homepage teaser with a `link` to the full list. */
export default function ProductRange({ content, items, link, id = 'range', compact = false, art }) {
  const titleId = `${id}-title`
  return (
    <Block id={id} labelledBy={titleId} tone={compact ? 'tint' : 'white'}>
      <div className={wrap}>
        <Head id={titleId} eyebrow={content.eyebrow} title={content.title} lead={content.lead} link={link} art={art} />
        {compact ? <Shelf items={items} titleId={titleId} /> : <Catalogue content={content} items={items} titleId={titleId} />}
      </div>
    </Block>
  )
}
