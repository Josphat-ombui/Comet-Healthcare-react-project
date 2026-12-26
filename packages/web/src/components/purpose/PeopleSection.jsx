import { useContent } from '../../context/ContentContext.jsx'
import { peopleGroups } from '../../lib/experts.js'
import PeopleSection from '../people/PeopleSection.jsx'

export default function PurposePeople({ content }) {
  const { leaders } = peopleGroups(useContent().site)
  return <PeopleSection id="people" titleId="purpose-people-title" content={content} people={leaders} large tone="tint" art="lattice" />
}
