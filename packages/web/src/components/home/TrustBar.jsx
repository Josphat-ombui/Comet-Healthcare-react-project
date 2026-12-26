import { Reveal } from './motion.jsx'
import { ArtBand, Block, Columns, TextLink, wrap } from '../ui/Layout.jsx'

/** Who Comet is, in one large sentence, with the facts behind it. */
export default function TrustBar({ content }) {
  return (
    <Block id="at-a-glance" labelledBy="trust-title" tone={content.tone} className="py-14 sm:py-20 lg:py-28">
      <div className={wrap}>
        <Reveal>
          <h2 id="trust-title" className="font-body text-[0.9375rem] font-medium tracking-normal text-slate">{content.eyebrow}</h2>
          <p className="mt-4 max-w-5xl text-balance text-2xl font-medium leading-[1.22] tracking-[-0.02em] sm:text-4xl lg:text-[2.75rem]">{content.lead}</p>
        </Reveal>
        {/* Production, laboratory and stores on one site: a batch goes from room to room. */}
        <ArtBand kind={content.art} className="mt-10 lg:mt-14" />
        <Columns items={content.items} className="mt-12 min-[26rem]:grid-cols-2 lg:mt-16 lg:grid-cols-4" />
        <div className="mt-12 flex flex-col gap-x-8 gap-y-5 lg:flex-row lg:items-baseline lg:justify-between">
          {content.partners.length > 0 && (
            <p className="text-lg text-slate">{content.partnersLabel} <span className="text-ink">{content.partners.join(', ')}</span></p>
          )}
          <TextLink cta={content.link} className="shrink-0 self-start" />
        </div>
      </div>
    </Block>
  )
}
