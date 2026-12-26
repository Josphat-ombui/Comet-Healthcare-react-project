import { Block, Figure, Head, Rows, wrap } from '../ui/Layout.jsx'

export default function HowWeWork({ content }) {
  return (
    <Block labelledBy="expert-how-title" tone={content.tone}>
      <div className={wrap}>
        <Head id="expert-how-title" {...content} />
        <div className="mt-10 grid gap-x-8 gap-y-10 lg:mt-14 lg:grid-cols-12">
          <div className="grid content-start gap-x-4 gap-y-8 min-[26rem]:grid-cols-2 lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:col-span-4 lg:grid-cols-1 lg:self-start">
            {content.photos.map((photo, i) => (
              <Figure key={i} src={photo.image} alt={photo.alt} caption={photo.caption} sizes="(min-width: 1024px) 400px, 50vw" />
            ))}
          </div>
          <Rows narrow items={content.items.map(({ title, body }) => ({ title, desc: body }))} className="lg:col-span-7 lg:col-start-6" />
        </div>
      </div>
    </Block>
  )
}
