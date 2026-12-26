import ScienceArt from '../components/ScienceArt.jsx'
import PageHero from '../components/PageHero.jsx'
import PhotoGrid from '../components/PhotoGrid.jsx'
import PhotoPanel from '../components/PhotoPanel.jsx'
import SectionReveal from '../components/SectionReveal'
import CTASection from '../components/CTASection'
import { useContent } from '../context/ContentContext.jsx'
import People from '../components/people/People.jsx'
import { peopleGroups } from '../lib/experts.js'
import PageSections, { Section } from '../components/PageSections.jsx'
import usePageMeta from '../lib/usePageMeta.js'

function PeopleSection({ id, art, content, people, large = false, muted = false }) {
  if (!people.length) return null
  return (
    <section id={id} className={`relative isolate overflow-clip scroll-mt-32 py-16 lg:py-24 ${muted ? 'bg-cream' : 'bg-white'}`} aria-labelledby={`${id}-title`}>
      <ScienceArt kind={art} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionReveal>
          <div className="mx-auto mb-12 max-w-2xl text-center">
            {content.eyebrow && <span className="eyebrow">{content.eyebrow}</span>}
            <h2 id={`${id}-title`} className="mt-3 font-heading text-3xl font-semibold text-ink sm:text-4xl">{content.title}</h2>
            {content.lead && <p className="mt-4 leading-relaxed text-slate">{content.lead}</p>}
          </div>
        </SectionReveal>
        <People people={people} large={large} />
      </div>
    </section>
  )
}

export default function Team() {
  const { site } = useContent()
  const { team } = site
  const groups = peopleGroups(site)

  usePageMeta(team.seo)

  return (
    <PageSections page="team">
      <Section id="hero"><PageHero scene="talk" content={team.hero} /></Section>

      <Section id="leaders"><PeopleSection id="our-leadership" art="helix" content={team.leaders} people={groups.leaders} large /></Section>
      <Section id="members"><PeopleSection id="our-team" art="lattice" content={team.members} people={groups.team} muted /></Section>
      <Section id="leadership"><PhotoPanel id="leadership" art="lattice" content={team.leadership} muted /></Section>
      <Section id="floor"><PhotoGrid id="across-the-site" art="tablets" content={team.floor} /></Section>
      <Section id="finalCta"><CTASection /></Section>
    </PageSections>
  )
}
