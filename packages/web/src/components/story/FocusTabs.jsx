import TabbedStory from '../TabbedStory.jsx'

export default function FocusTabs({ content, art = 'dissolution' }) {
  return <TabbedStory id="focus" prefix="focus" titleId="focus-title" content={content} art={art} />
}
