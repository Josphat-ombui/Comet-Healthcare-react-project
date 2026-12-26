import SplitStory from '../SplitStory.jsx'
import Button from '../ui/Button.jsx'
import { Facts, TextLink } from '../ui/Layout.jsx'

export default function PeopleVision({ content }) {
  return (
    <SplitStory
      id="people-vision"
      art="carbon"
      titleId="culture-people-vision-title"
      content={{ ...content, lead: content.quote }}
      ratio="aspect-[3/2]"
      side={<Facts items={content.stats} className="mt-10 grid-cols-2" />}
    >
      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
        <Button cta={content.primary} size="lg">{content.primary.label}</Button>
        <TextLink cta={content.secondary} />
      </div>
    </SplitStory>
  )
}
