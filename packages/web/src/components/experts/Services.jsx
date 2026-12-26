import { Reveal } from '../home/motion.jsx'
import { ArtBand, Block, ColumnHead, Figure, Points, TextLink, wrap } from '../ui/Layout.jsx'

export default function Services({ content }) {
  return (
    <Block labelledBy="expert-services-title" tone={content.tone}>
      <div className={wrap}>
        <div className="grid gap-x-8 gap-y-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <ColumnHead id="expert-services-title" eyebrow={content.eyebrow} title={content.title} />
            <p className="soft mt-5 max-w-2xl leading-relaxed sm:text-[1.0625rem]">{content.lead}</p>
            <TextLink cta={content.link} className="mt-6" />
          </Reveal>
          <Figure src={content.image} alt={content.imageAlt} caption={content.caption} sizes="(min-width: 1024px) 500px, 100vw" className="lg:col-span-5" />
        </div>
        <ArtBand kind={content.art} className="mt-14 max-w-4xl lg:ml-[25%] lg:mt-20" />
        <ul className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {content.items.map((service, i) => (
            <li key={i}>
              <Reveal delay={(i % 3) * 0.06} className="border-t-2 border-ink pt-4">
                <h3 className="text-xl font-semibold leading-snug">{service.title}</h3>
                <p className="soft mt-2 leading-relaxed">{service.intro}</p>
                <Points items={service.bullets} className="mt-4 text-[0.9375rem]" />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </Block>
  )
}
