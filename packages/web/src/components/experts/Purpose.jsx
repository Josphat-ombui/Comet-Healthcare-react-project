import { Block, Figure, Head, Points, wrap } from '../ui/Layout.jsx'
import { Reveal } from '../home/motion.jsx'

function Part({ part, className }) {
  return (
    <div className={className}>
      <Figure src={part.image} alt={part.imageAlt} sizes="(min-width: 1024px) 600px, 100vw" />
      <Reveal>
        {part.badge && <p className="soft mt-5 text-[0.9375rem]">{part.badge}</p>}
        <h3 className="mt-1 text-2xl font-semibold leading-tight sm:text-3xl">{part.title}</h3>
        <p className="soft mt-4 leading-relaxed sm:text-[1.0625rem]">{part.body}</p>
        <Points items={part.points} className="mt-6 font-semibold" />
      </Reveal>
    </div>
  )
}

/** Two parts that stand a little apart in height, like two columns of a printed page. */
export default function Purpose({ content }) {
  return (
    <Block labelledBy="expert-purpose-title" tone={content.tone}>
      <div className={wrap}>
        <Head id="expert-purpose-title" eyebrow={content.eyebrow} title={content.title} highlight={content.highlight} art={content.art} />
        <div className="mt-10 grid gap-x-8 gap-y-14 lg:mt-14 lg:grid-cols-12">
          <Part part={content.left} className="lg:col-span-7" />
          <Part part={content.right} className="lg:col-span-5 lg:mt-24" />
        </div>
      </div>
    </Block>
  )
}
