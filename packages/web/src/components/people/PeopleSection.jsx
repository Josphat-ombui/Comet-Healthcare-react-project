import { Block, Head, wrap } from '../ui/Layout.jsx'
import People from './People.jsx'

/** A heading and the people under it. */
export default function PeopleSection({ id, titleId = `${id}-title`, content, people, large, quotes, tone, art, children }) {
  if (!people.length) return null
  return (
    <Block id={id} labelledBy={titleId} tone={tone}>
      <div className={wrap}>
        <Head id={titleId} {...content} art={art}>{children}</Head>
        <People people={people} large={large} quotes={quotes} className="mt-10 lg:mt-14" />
      </div>
    </Block>
  )
}
