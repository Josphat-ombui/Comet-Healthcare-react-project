import { useContent } from '../../context/ContentContext.jsx'
import { peopleGroups } from '../../lib/experts.js'
import PeopleSection from '../people/PeopleSection.jsx'

export default function Leadership({ content }) {
  const { leaders } = peopleGroups(useContent().site)
  return <PeopleSection titleId="expert-leadership-title" content={content} people={leaders} large art="lattice" />
}
