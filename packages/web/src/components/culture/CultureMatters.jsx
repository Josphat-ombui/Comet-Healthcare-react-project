import SplitStory from '../SplitStory.jsx'
import { Figure, Rows } from '../ui/Layout.jsx'

export default function CultureMatters({ content }) {
  return (
    <SplitStory
      id="culture"
      art="record"
      titleId="culture-matters-title"
      content={content}
      tone="tint"
      reverse
      side={<Figure src={content.secondaryImage} alt={content.secondaryImageAlt} caption={content.badge} sizes="(min-width: 1024px) 420px, 70vw" className="mt-4 w-3/4 sm:mt-8" />}
    >
      <Rows narrow items={content.commitments} className="mt-10" />
    </SplitStory>
  )
}
