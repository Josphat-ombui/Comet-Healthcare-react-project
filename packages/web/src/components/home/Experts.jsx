import Button from '../ui/Button.jsx'
import PeopleSection from '../people/PeopleSection.jsx'
import { useContent } from '../../context/ContentContext.jsx'
import { peopleGroups } from '../../lib/experts.js'

export default function Experts({ content }) {
  const { button, ...head } = content
  const { leaders } = peopleGroups(useContent().site)
  return (
    <PeopleSection titleId="experts-title" content={head} people={leaders} large art="lattice">
      <Button cta={button} size="lg" className="mt-6 sm:ml-8">{button.label}</Button>
    </PeopleSection>
  )
}
