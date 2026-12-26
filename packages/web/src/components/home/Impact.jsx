import { Star } from 'lucide-react'
import { ArtBand, Block, Columns, Facts, Head, wrap } from '../ui/Layout.jsx'

export default function Impact({ content }) {
  const { story } = content
  const stars = Math.min(5, Math.round(Number(story.rating)) || 0)

  return (
    <Block id="impact" labelledBy="impact-title" own="deep" tone={content.tone}>
      <div className={wrap}>
        <Head id="impact-title" {...content} art="" />
        <ArtBand kind={content.art} className="mt-12 max-w-4xl lg:ml-[25%] lg:mt-16" />
        <Facts big items={content.stats} className="mt-12 sm:grid-cols-3 lg:mt-20" />
        {story.quote && (
          <figure className="mt-16 lg:mt-24 lg:grid lg:grid-cols-12 lg:gap-x-8">
            <blockquote className="text-balance font-heading text-2xl font-medium leading-snug tracking-tight sm:text-3xl lg:col-span-8">“{story.quote}”</blockquote>
            <figcaption className="mt-5 lg:col-span-3 lg:col-start-10 lg:mt-1.5">
              <span className="block font-semibold">{story.name}</span>
              <span className="soft mt-1 block text-[0.9375rem] leading-snug">{story.role}</span>
              {stars > 0 && (
                <span className="mt-3 flex gap-0.5" role="img" aria-label={`${stars} out of 5 stars`}>
                  {Array.from({ length: stars }).map((_, s) => <Star key={s} size={15} className="fill-azure text-azure" aria-hidden="true" />)}
                </span>
              )}
            </figcaption>
          </figure>
        )}
        <Columns items={content.points} className="mt-16 sm:grid-cols-3 lg:mt-20" />
      </div>
    </Block>
  )
}
