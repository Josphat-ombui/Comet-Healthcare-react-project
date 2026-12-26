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
      <Section id="hero"><PageHero art="carbon" content={team.hero} /></Section>
      <Section id="leaders"><PeopleSection id="our-leadership" content={team.leaders} people={groups.leaders} large art="lattice" /></Section>
      <Section id="members"><PeopleSection id="our-team" content={team.members} people={groups.team} art="plan" /></Section>
      <Section id="leadership"><PhotoPanel id="leadership" art="record" content={team.leadership} muted /></Section>
      <Section id="floor"><PhotoGrid id="across-the-site" art="press" content={team.floor} /></Section>
      <Section id="finalCta"><CTASection /></Section>
    </PageSections>
  )
}
