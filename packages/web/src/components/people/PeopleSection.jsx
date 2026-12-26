import { Block, Head, wrap } from '../ui/Layout.jsx'
import People from './People.jsx'

/** A heading and the people under it. */
export default function PeopleSection({ id, titleId = `${id}-title`, content, people, large, quotes, children }) {
  if (!people.length) return null
  return (
    <Block id={id} labelledBy={titleId} tone={content.tone}>
      <div className={wrap}>
        <Head id={titleId} {...content}>{children}</Head>
        <People people={people} large={large} quotes={quotes} className="mt-10 lg:mt-14" />
      </div>
    </Block>
  )
}
