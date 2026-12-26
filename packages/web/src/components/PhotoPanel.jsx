import ScienceArt, { isLong } from './art/ScienceArt.jsx'
import { Reveal } from './home/motion.jsx'
import Photo from './ui/Photo.jsx'
import { ArtBand, Block, ColumnHead, Points, TextLink, wrap } from './ui/Layout.jsx'

/**
 * A photo that runs to the edge of the window, with words beside it. `wide` gives the photo the
 * whole width and puts the words underneath.
 */
export default function PhotoPanel({ content, id, reverse = false, muted = false, wide = false, art, children }) {
  const titleId = `${id}-title`
  const words = (
    <>
      <p className="soft text-lg leading-relaxed">{content.body}</p>
      <Points items={content.points} className="mt-6" />
      {children}
      <TextLink cta={content.link} className="mt-7" />
    </>
  )

  if (wide) {
    return (
      <Block id={id} labelledBy={titleId} tone={muted ? 'tint' : 'white'} className="">
        <Reveal from="photo" className="h-72 overflow-hidden bg-ice-dark sm:h-[28rem] lg:h-[min(46rem,82svh)] low:h-[80svh]">
          <Photo src={content.image} alt={content.alt} className="h-full w-full object-cover" />
        </Reveal>
        <div className={`${wrap} grid gap-x-8 gap-y-5 py-10 sm:py-14 lg:grid-cols-12 lg:py-16`}>
          <Reveal className="lg:col-span-7"><ColumnHead id={titleId} eyebrow={content.eyebrow} title={content.title} /></Reveal>
          <Reveal className="lg:col-span-5 lg:pt-8">{words}</Reveal>
        </div>
        {art && <div className={wrap}><ArtBand kind={art} className="pb-14 lg:pb-20" /></div>}
      </Block>
    )
  }

  return (
    <Block id={id} labelledBy={titleId} tone={muted ? 'tint' : 'white'} className="">
      <div className="lg:grid lg:min-h-[36rem] lg:grid-cols-2">
        <Reveal from="photo" className={`aspect-[3/2] overflow-hidden bg-ice-dark lg:aspect-auto ${reverse ? 'lg:order-2' : ''}`}>
          <Photo src={content.image} alt={content.alt} sizes="(min-width: 1024px) 50vw, 100vw" className="h-full w-full object-cover" />
        </Reveal>
        <Reveal className={`w-full self-center px-4 py-12 sm:px-6 sm:py-16 lg:max-w-[40rem] lg:py-20 ${reverse ? 'lg:justify-self-end lg:pl-8 lg:pr-16 xl:pr-24' : 'lg:pl-16 lg:pr-8 xl:pl-24'}`}>
          <ColumnHead id={titleId} eyebrow={content.eyebrow} title={content.title} className="mb-5" />
          {words}
          {art && <ScienceArt kind={art} band={isLong(art)} className={`mt-10 ${isLong(art) ? '' : 'w-3/4'}`} />}
        </Reveal>
      </div>
    </Block>
  )
}
