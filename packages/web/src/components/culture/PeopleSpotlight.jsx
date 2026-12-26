import PeopleSection from '../people/PeopleSection.jsx'
import { useContent } from '../../context/ContentContext.jsx'
import { publicExperts } from '../../lib/experts.js'

export default function PeopleSpotlight({ content }) {
  const everyone = publicExperts(useContent().site)
  const people = content.members.map((member) => everyone.find((person) => person.slug === member.person)).filter(Boolean)
  const quotes = Object.fromEntries(content.members.map((member) => [member.person, member.quote]))
  return <PeopleSection id="people" titleId="culture-people-title" content={content} people={people} quotes={quotes} art="lattice" />
}
