import TabbedStory from '../TabbedStory.jsx'

export default function PrinciplesSection({ content }) {
  return <TabbedStory id="principles" prefix="purpose" titleId="purpose-principles-title" label="Our guiding principles" content={content} tone="tint" art="titration" />
}
