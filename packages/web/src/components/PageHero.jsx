import ScienceArt from './ScienceArt.jsx'
import Photo from './ui/Photo.jsx'

/**
 * Inner-page banner: a wide photo with a solid panel overlapping its lower
 * edge. Without a photo the panel sits on a plain tinted band. `art` is the
 * drawing beside the panel, or under it on narrow screens, (see ScienceArt).
 */
export default function PageHero({ content, children, breadcrumb, art }) {
  const { eyebrow, title, lead, image, imageAlt, focus } = content
  return (
    <section className="relative isolate overflow-clip bg-ice dots">
      {image && (
        <div className="h-56 overflow-hidden bg-primary-100 sm:h-80 lg:h-[26rem]">
          <Photo src={image} alt={imageAlt} eager style={{ objectPosition: focus }} className="h-full w-full object-cover motion-safe:animate-settle" />
        </div>
      )}
      <div className={`mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8 lg:pb-16 ${image ? '' : 'pt-12 lg:pt-16'}`}>
        <div className={`intro relative border-t-4 border-primary bg-white p-6 shadow-card sm:p-10 lg:max-w-4xl lg:p-12 ${image ? '-mt-14 sm:-mt-24 lg:-mt-36' : ''}`}>
          {breadcrumb && <div className="mb-5">{breadcrumb}</div>}
          {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
          <h1 className="text-3xl font-medium leading-tight tracking-tight text-ink text-balance sm:text-4xl lg:text-5xl">{title}</h1>
          {lead && <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate sm:text-lg">{lead}</p>}
          {children && <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{children}</div>}
        </div>
      </div>
      {art && <ScienceArt kind={art} at="hero" named />}
    </section>
  )
}
