import Button from '../ui/Button.jsx'
import { ArtBand, Block, Figure, Head, TextLink, wrap } from '../ui/Layout.jsx'
import { Link } from '../ui/SmartLink.jsx'

function Story({ item, label, first }) {
  return (
    <Link to={item.to} className="group block">
      <Figure
        src={item.image}
        alt={item.alt}
        ratio={first ? 'aspect-[3/2] lg:aspect-auto lg:h-[35.5rem]' : 'aspect-[3/2] lg:aspect-auto lg:h-60'}
        sizes={first ? '(min-width: 1024px) 800px, 100vw' : '(min-width: 1024px) 420px, 100vw'}
      />
      <p className="soft mt-4 text-[0.9375rem]">{item.category}</p>
      <h3 className={`mt-1 font-semibold leading-tight decoration-2 underline-offset-4 group-hover:text-primary group-hover:underline ${first ? 'text-2xl lg:text-3xl' : 'text-xl'}`}>{item.title}</h3>
      <p className="soft mt-2 max-w-xl leading-relaxed">{item.desc}</p>
      <span className="sr-only">{label}</span>
    </Link>
  )
}

/** One large photo story, with the others beside it. */
export default function Innovations({ content }) {
  const [first, ...rest] = content.items
  return (
    <Block id="innovations" labelledBy="innovations-title" tone={content.tone}>
      <div className={wrap}>
        <Head id="innovations-title" {...content} art="" />
        <ArtBand kind={content.art} className="mt-12 lg:mt-16" />
        <div className="mt-10 grid gap-x-8 gap-y-10 lg:mt-14 lg:grid-cols-12">
          {first && <div className="lg:col-span-8"><Story item={first} label={content.linkLabel} first /></div>}
          <div className="grid content-start gap-x-8 gap-y-10 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
            {rest.map((item, i) => <Story key={i} item={item} label={content.linkLabel} />)}
          </div>
        </div>
        {content.note && (
          <div className="mt-14 flex flex-col gap-x-8 gap-y-6 border-t border-mist pt-6 lg:flex-row lg:items-center lg:justify-between">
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
