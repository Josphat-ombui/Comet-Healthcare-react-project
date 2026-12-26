import SplitStory from '../SplitStory.jsx'
import { Facts } from '../ui/Layout.jsx'

export default function MissionStatement({ content }) {
  return (
    <SplitStory
      id="mission"
      art="granulator"
      titleId="mission-statement-title"
      content={content}
      side={<Facts items={content.stats} className="mt-10 grid-cols-2" />}
    >
      {content.note && <p className="mt-8 max-w-xl border-l-4 border-primary pl-5 text-lg font-semibold leading-snug">{content.note}</p>}
    </SplitStory>
  )
}
