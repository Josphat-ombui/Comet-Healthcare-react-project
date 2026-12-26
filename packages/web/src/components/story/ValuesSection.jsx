import { Block, Head, Rows, wrap } from '../ui/Layout.jsx'

export default function ValuesSection({ content }) {
  return (
    <Block id="values" labelledBy="values-title" tone="deep">
      <div className={wrap}>
        <Head id="values-title" {...content} art="lattice" />
        <Rows items={content.items} className="mt-10 lg:mt-14" />
      </div>
    </Block>
  )
}
