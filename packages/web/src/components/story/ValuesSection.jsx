import { Block, Head, Rows, wrap } from '../ui/Layout.jsx'

export default function ValuesSection({ content }) {
  return (
    <Block id="values" labelledBy="values-title" own="deep" tone={content.tone}>
      <div className={wrap}>
        <Head id="values-title" {...content} />
        <Rows items={content.items} className="mt-10 lg:mt-14" />
      </div>
    </Block>
  )
}
