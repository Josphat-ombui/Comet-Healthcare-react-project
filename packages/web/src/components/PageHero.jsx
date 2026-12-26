import ScienceArt from './art/ScienceArt.jsx'
import Photo from './ui/Photo.jsx'
import { Reveal } from './home/motion.jsx'
import { wrap } from './ui/Layout.jsx'

/**
 * Top of an inner page: a large title, the introduction and buttons beside each
 * other, then the photo across the whole window. The drawing stands above the introduction. A breadcrumb stands in place of the small name.
 */
export default function PageHero({ content, children, breadcrumb }) {
  const { eyebrow, title, lead, image, imageAlt, focus, art } = content
  return (
    <section className="bg-white">
      <div className={`${wrap} pb-10 pt-6 sm:pt-8 lg:pb-14`}>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 text-[0.9375rem] text-slate">
          {breadcrumb}
          {!breadcrumb && eyebrow && <p className="kicker">{eyebrow}</p>}
        </div>
        <div className="intro mt-8 grid items-end gap-x-8 gap-y-6 sm:mt-12 lg:mt-16 lg:grid-cols-12">
          <h1 className="text-[2.25rem] font-semibold leading-[1.04] sm:text-6xl lg:col-span-7 lg:text-[4.25rem]">{title}</h1>
          <div className="lg:col-span-5 lg:pb-1.5">
            <ScienceArt kind={art} named className="art-top" />
            {lead && <p className="text-lg leading-relaxed text-slate">{lead}</p>}
            {children && <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{children}</div>}
          </div>
        </div>
      </div>
      {image && (
        <Reveal from="photo" className="h-60 overflow-hidden bg-ice-dark sm:h-96 lg:h-[min(36rem,64svh)] low:h-[70svh]">
          <Photo src={image} alt={imageAlt} eager style={{ objectPosition: focus }} className="h-full w-full object-cover" />
        </Reveal>
      )}
    </section>
  )
}
