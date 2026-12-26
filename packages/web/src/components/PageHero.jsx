import ScienceArt from './ScienceArt.jsx'
import SceneArt from './SceneArt.jsx'
import Photo from './ui/Photo.jsx'

/**
 * Inner-page banner: a wide photo with a solid panel overlapping its lower
 * edge. Without a photo the panel sits on a plain tinted band. `art` is the
 * line drawing beside the panel (see ScienceArt), `scene` an illustration there (see
 * SceneArt). On narrow screens both stand under the panel.
 */
export default function PageHero({ content, children, breadcrumb, art, scene }) {
  const { eyebrow, title, lead, image, imageAlt, focus } = content
  return (
    <section className="relative isolate overflow-clip bg-ice glow dots">
      {image && (
        <div className="h-56 overflow-hidden bg-primary-100 sm:h-80 lg:h-[26rem] lg:rounded-b-[3rem]">
          <Photo src={image} alt={imageAlt} eager style={{ objectPosition: focus }} className="h-full w-full object-cover motion-safe:animate-settle" />
        </div>
      )}
      <div className={`mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8 lg:pb-16 ${image ? '' : 'pt-12 lg:pt-16'} ${scene ? 'lg:grid lg:grid-cols-[minmax(0,56rem)_minmax(15rem,1fr)] lg:items-end lg:gap-8' : ''}`}>
        <div className={`intro relative rounded-3xl bg-white p-6 shadow-card-hover inset-ring inset-ring-mist/60 sm:p-10 lg:max-w-4xl lg:p-12 ${image ? '-mt-14 sm:-mt-24 lg:-mt-36' : ''}`}>
          <span className="absolute left-6 top-0 h-1.5 w-16 rounded-b-full bg-linear-to-r/oklch from-primary to-primary-strong sm:left-10 lg:left-12" aria-hidden="true" />
          {breadcrumb && <div className="mb-5">{breadcrumb}</div>}
          {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
          <h1 className="text-3xl font-medium leading-tight tracking-tight text-ink text-balance sm:text-4xl lg:text-5xl">{title}</h1>
          {lead && <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate sm:text-lg">{lead}</p>}
          {children && <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{children}</div>}
        </div>
        {scene && <SceneArt scene={scene} className="mx-auto mt-8 w-60 sm:w-72 lg:-mb-4 lg:mt-0 lg:w-full lg:max-w-80" />}
      </div>
      {art && !scene && <ScienceArt kind={art} at="hero" named />}
    </section>
  )
}
