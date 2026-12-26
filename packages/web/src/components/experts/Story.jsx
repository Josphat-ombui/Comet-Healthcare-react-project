import SplitStory from '../SplitStory.jsx'
import { Facts } from '../ui/Layout.jsx'

export default function Story({ content }) {
  return (
    <SplitStory
      id="story"
      art="dryer"
      titleId="expert-story-title"
      content={{ ...content, caption: [content.badge, content.caption].filter(Boolean).join('. ') }}
      ratio="aspect-[3/2]"
      side={<Facts items={content.stats} className="mt-10 grid-cols-2" />}
    />
  )
}
