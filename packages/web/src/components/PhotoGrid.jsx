import ScienceArt from './ScienceArt.jsx'
import SectionHeading from './SectionHeading.jsx'
import Photo from './ui/Photo.jsx'
import { Reveal, Stagger, StaggerItem } from './home/motion.jsx'

/**
 * Captioned photo cards. On phones they become a swipeable row, so a page
 * never turns into a long stack of pictures; from 640px they form a grid.
 * `numbered` presents the cards as an ordered sequence of steps.
 */
export default function PhotoGrid({ content, id, numbered = false, muted = false, art }) {
  const titleId = `${id}-title`
  return (
    <section id={id} className={`relative isolate overflow-clip scroll-mt-36 py-16 lg:py-24 ${muted ? 'bg-ice' : 'bg-white'}`} aria-labelledby={titleId}>
      {art && <ScienceArt kind={art} />}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading id={titleId} eyebrow={content.eyebrow} title={content.title} lead={content.lead} />
        </Reveal>
        <Stagger from="hex"
          as={numbered ? 'ol' : 'ul'}
          aria-labelledby={titleId}
          className={`photo-row mt-10 lg:mt-12 ${content.items.length === 3 ? 'photo-row-3' : ''}`}
        >
          {content.items.map((item, i) => (
            <StaggerItem as="li" key={i} className="flex">
              <div className="lift lift-line group flex w-full flex-col overflow-hidden rounded-2xl bg-white shadow-card inset-ring inset-ring-mist/70 hover:shadow-card-hover">
              <div className="aspect-[3/2] overflow-hidden bg-cream-dark">
                <Photo
                  src={item.image}
                  alt={item.alt}
                  sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 82vw"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out-strong group-hover:scale-105"
                />
              </div>
              <div className="flex-1 p-5 sm:p-6">
                <h3 className="flex items-center gap-3 text-lg font-semibold text-ink">
                  {numbered && <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-base text-primary">{i + 1}</span>}
                  {item.title}
                </h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-slate">{item.desc}</p>
              </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
