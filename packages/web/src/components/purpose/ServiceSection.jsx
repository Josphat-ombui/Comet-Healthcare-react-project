import { Block, Head, Rows, TextLink, wrap } from '../ui/Layout.jsx'

export default function ServiceSection({ content }) {
  const items = content.items.map((item) => ({ title: item.title, desc: item.body, children: <TextLink cta={item.link} className="mt-4 text-ink" /> }))
  return (
    <Block id="service" labelledBy="purpose-service-title" tone={content.tone}>
      <div className={wrap}>
        <Head id="purpose-service-title" {...content} />
        <Rows items={items} className="mt-10 lg:mt-14" />
      </div>
    </Block>
  )
}
