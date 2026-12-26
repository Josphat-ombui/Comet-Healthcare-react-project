import PageHero from '../components/PageHero.jsx'
import PhotoGrid from '../components/PhotoGrid.jsx'
import PhotoPanel from '../components/PhotoPanel.jsx'
import CTASection from '../components/CTASection.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import PeopleSection from '../components/people/PeopleSection.jsx'
import { useContent } from '../context/ContentContext.jsx'
import { peopleGroups } from '../lib/experts.js'
import usePageMeta from '../lib/usePageMeta.js'

export default function Team() {
  const { site } = useContent()
  const { team } = site
  const groups = peopleGroups(site)

  usePageMeta(team.seo)

  return (
    <PageSections page="team">
      <Section id="hero"><PageHero content={team.hero} /></Section>
      <Section id="leaders"><PeopleSection id="our-leadership" content={team.leaders} people={groups.leaders} large /></Section>
      <Section id="members"><PeopleSection id="our-team" content={team.members} people={groups.team} /></Section>
      <Section id="leadership"><PhotoPanel id="leadership" content={team.leadership} /></Section>
      <Section id="floor"><PhotoGrid id="across-the-site" content={team.floor} /></Section>
      <Section id="finalCta"><CTASection /></Section>
    </PageSections>
  )
}
