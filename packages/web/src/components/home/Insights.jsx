import Button from '../ui/Button.jsx'
import { ArtBand, Block, Figure, Head, TextLink, wrap } from '../ui/Layout.jsx'
import { Link } from '../ui/SmartLink.jsx'

/** Articles as a reading list. */
export default function Insights({ content }) {
  return (
    <Block id="insights" labelledBy="insights-title" tone={content.tone}>
      <div className={wrap}>
        <Head id="insights-title" {...content} art="" />
        <ArtBand kind={content.art} className="mt-10 lg:mt-14" />
        <ul className="mt-8 divide-y divide-mist border-y border-mist">
          {content.items.map((article, i) => (
            <li key={i}>
              <Link to={article.to} className="group grid grid-cols-[6rem_1fr] items-start gap-x-4 py-6 sm:grid-cols-[14rem_1fr] sm:gap-x-8 lg:grid-cols-12 lg:py-8">
                <Figure src={article.image} sizes="(min-width: 640px) 300px, 100px" ratio="aspect-square sm:aspect-[3/2]" className="lg:col-span-3" />
                <div className="lg:col-span-9 lg:grid lg:grid-cols-9 lg:gap-x-8">
                  <div className="lg:col-span-5">
                    <p className="soft text-[0.9375rem]">{[article.category, content.readTime].filter(Boolean).join(', ')}</p>
                    <h3 className="mt-1.5 text-lg font-semibold leading-snug decoration-2 underline-offset-4 group-hover:text-primary group-hover:underline sm:text-2xl">{article.title}</h3>
                  </div>
                  <p className="soft mt-2 leading-relaxed max-sm:hidden lg:col-span-4 lg:mt-7">{article.desc}</p>
                </div>
                <span className="sr-only">{content.linkLabel}</span>
              </Link>
            </li>
          ))}
        </ul>
        {content.note && (
          <div className="mt-10 flex flex-col gap-x-8 gap-y-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="soft text-[0.9375rem]">{content.noteEyebrow}</p>
              <p className="mt-1 max-w-xl text-xl font-semibold leading-snug">{content.note}</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
              <Button cta={content.primary} size="lg">{content.primary.label}</Button>
              <TextLink cta={content.secondary} />
            </div>
          </div>
        )}
      </div>
    </Block>
  )
}
