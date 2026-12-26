import ScienceArt, { isLong } from './art/ScienceArt.jsx'
import { Reveal } from './home/motion.jsx'
import { Block, ColumnHead, Figure, Paragraphs, wrap } from './ui/Layout.jsx'

/** Words beside a photo, both on the grid. `side` goes under the photo, children under the words, then the drawing. */
export default function SplitStory({ id, titleId = `${id}-title`, content, reverse = false, ratio = 'aspect-[3/2] lg:aspect-[4/5]', side, children }) {
  const { art } = content
  return (
    <Block id={id} labelledBy={titleId} tone={content.tone}>
      <div className={`${wrap} grid gap-x-8 gap-y-10 lg:grid-cols-12`}>
        <Reveal className={`lg:col-span-6 ${reverse ? 'lg:order-2 lg:col-start-7' : ''}`}>
          <ColumnHead id={titleId} eyebrow={content.eyebrow} title={content.title} lead={content.lead} />
          <Paragraphs items={content.paragraphs || []} className="mt-6 max-w-xl" />
          {children}
          <ScienceArt kind={art} band={isLong(art)} named className={`mt-10 ${isLong(art) ? '' : 'w-4/5'}`} />
        </Reveal>
        <div className={reverse ? 'lg:col-span-5' : 'lg:col-span-5 lg:col-start-8'}>
          <Figure src={content.image} alt={content.imageAlt} caption={content.caption} ratio={ratio} sizes="(min-width: 1024px) 520px, 100vw" />
          {side}
        </div>
      </div>
    </Block>
  )
}
