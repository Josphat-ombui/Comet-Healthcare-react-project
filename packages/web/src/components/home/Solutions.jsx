import ScienceArt from '../art/ScienceArt.jsx'
import Button from '../ui/Button.jsx'
import { Block, ColumnHead, Figure, Rows, TextLink, wrap } from '../ui/Layout.jsx'

/** What Comet does, as a list beside a photo that stays in view. */
export default function Solutions({ content }) {
  return (
    <Block id="solutions" labelledBy="solutions-title" tone={content.tone}>
      <div className={`${wrap} grid gap-x-8 gap-y-12 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          <Figure
            src={content.image}
            alt={content.imageAlt}
            caption={content.badge}
            sizes="(min-width: 1024px) 520px, 100vw"
            ratio="aspect-[3/2] lg:aspect-[4/5]"
            className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)]"
          />
        </div>
        <div className="lg:col-span-7 lg:pl-8">
          <ColumnHead id="solutions-title" eyebrow={content.eyebrow} title={content.title} />
          <p className="soft mt-5 max-w-xl text-lg leading-relaxed">{content.lead}</p>
          <ScienceArt kind={content.art} className="mt-8 w-48 sm:w-64" />
          <Rows narrow items={content.items} className="mt-10" />
          <div className="mt-8 flex flex-col items-start gap-x-8 gap-y-5 sm:flex-row sm:flex-wrap sm:items-center">
            <Button cta={content.secondary} size="lg">{content.secondary.label}</Button>
            <TextLink cta={content.primary} />
            <TextLink cta={content.featureLink} />
          </div>
        </div>
      </div>
    </Block>
  )
}
