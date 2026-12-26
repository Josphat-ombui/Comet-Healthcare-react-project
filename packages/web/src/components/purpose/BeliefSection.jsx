import SplitStory from '../SplitStory.jsx'
import { Points } from '../ui/Layout.jsx'

export default function BeliefSection({ content }) {
  const { quote, statValue, statLabel, commitments, badge } = content
  return (
    <SplitStory
      id="belief"
      art="paracetamol"
      titleId="purpose-belief-title"
      content={{ ...content, caption: badge }}
      side={(
        <>
          {quote && <p className="mt-8 font-heading text-2xl font-medium leading-snug tracking-tight">“{quote}”</p>}
          {statValue && <p className="soft mt-4"><span className="font-semibold text-ink">{statValue}</span> {statLabel}</p>}
        </>
      )}
    >
      <Points items={commitments} className="mt-8 max-w-xl text-lg font-semibold" />
    </SplitStory>
  )
}
