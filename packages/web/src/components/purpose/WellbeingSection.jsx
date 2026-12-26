import { Reveal } from '../home/motion.jsx'
import { ArtBand, Block, ColumnHead, Facts, Figure, Paragraphs, wrap } from '../ui/Layout.jsx'

export default function WellbeingSection({ content }) {
  return (
    <Block id="wellbeing" labelledBy="purpose-wellbeing-title" own="deep" tone={content.tone}>
      <div className={wrap}>
        <div className="grid gap-x-8 gap-y-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <ColumnHead id="purpose-wellbeing-title" eyebrow={content.eyebrow} title={content.title} />
            <Paragraphs items={content.paragraphs} className="mt-6 max-w-xl" />
            <p className="mt-8 max-w-xl font-heading text-2xl font-medium leading-snug tracking-tight">{content.statement}</p>
          </Reveal>
          <Figure src={content.image} caption={content.imageCaption} sizes="(min-width: 1024px) 600px, 100vw" className="lg:col-span-6" />
        </div>
        <ArtBand kind={content.art} className="mt-14 lg:mt-20" />
        <Facts big items={content.metrics} className="mt-12 sm:grid-cols-3" />
        <div className="soft mt-12 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-t border-white/25 pt-5">
          <ul className="flex flex-wrap gap-x-6 gap-y-1">{content.badges.map((badge, i) => <li key={i}>{badge}</li>)}</ul>
          {content.note && <p>{content.noteEyebrow} <span className="font-semibold text-white">{content.note}</span></p>}
        </div>
      </div>
    </Block>
  )
}
