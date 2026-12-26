import { Reveal } from '../home/motion.jsx'
import { Block, Figure, Head, Paragraphs, wrap } from '../ui/Layout.jsx'

export default function MissionVision({ content }) {
  const parts = [[content.missionTitle, content.missionPoints], [content.visionTitle, content.visionPoints]]
  return (
    <Block labelledBy="expert-mission-title" own="deep" tone={content.tone}>
      <div className={wrap}>
        <Head id="expert-mission-title" eyebrow={content.eyebrow} title={content.title} art={content.art} />
        <div className="mt-10 grid gap-x-8 gap-y-10 lg:mt-14 lg:grid-cols-12">
          <Figure src={content.image} alt={content.imageAlt} caption={[content.badge, content.caption].filter(Boolean).join(': ')} sizes="(min-width: 1024px) 600px, 100vw" className="lg:col-span-6" />
          <div className="space-y-10 lg:col-span-5 lg:col-start-8">
            {parts.map(([title, points]) => (
              <Reveal key={title}>
                <h3 className="border-t border-white/30 pt-4 text-2xl font-semibold">{title}</h3>
                <Paragraphs items={points} className="mt-4" />
              </Reveal>
            ))}
          </div>
        </div>
        {content.values.length > 0 && (
          <ul className="mt-14 flex flex-wrap gap-x-10 gap-y-2 border-t border-white/30 pt-5 font-heading text-xl font-medium sm:text-2xl">
            {content.values.map((value, i) => <li key={i}>{value}</li>)}
          </ul>
        )}
      </div>
    </Block>
  )
}
