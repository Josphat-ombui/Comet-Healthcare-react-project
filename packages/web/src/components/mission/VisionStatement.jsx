import ScienceArt from '../art/ScienceArt.jsx'
import SplitStory from '../SplitStory.jsx'
import { Rows } from '../ui/Layout.jsx'

export default function VisionStatement({ content }) {
  return (
    <SplitStory
      id="vision"
      titleId="mission-vision-title"
      content={{ ...content, caption: [content.captionEyebrow, content.caption].filter(Boolean).join(': ') }}
      tone="tint"
      reverse
      ratio="aspect-[3/2]"
      side={(
        <>
          {content.quote && <p className="mt-10 font-heading text-3xl font-medium leading-tight tracking-tight sm:text-4xl">“{content.quote}”</p>}
          <ScienceArt kind="cartons" className="mt-12" />
        </>
      )}
    >
      <Rows narrow items={content.pillars} className="mt-10" />
    </SplitStory>
  )
}
