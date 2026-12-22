import { ArrowRight, CalendarDays } from 'lucide-react'
import { useContent } from '../context/ContentContext.jsx'
import usePageMeta from '../lib/usePageMeta.js'
import Breadcrumb from '../components/Breadcrumb.jsx'
import PageHero from '../components/PageHero.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import PhotoGrid from '../components/PhotoGrid.jsx'
import Button from '../components/ui/Button.jsx'
import BeliefSection from '../components/purpose/BeliefSection.jsx'
import PrinciplesSection from '../components/purpose/PrinciplesSection.jsx'
import WellbeingSection from '../components/purpose/WellbeingSection.jsx'
import ServiceSection from '../components/purpose/ServiceSection.jsx'
import PeopleSection from '../components/purpose/PeopleSection.jsx'
import StoryCTA from '../components/story/StoryCTA.jsx'

export default function Purpose() {
  const { purpose } = useContent().site
  const { hero } = purpose
  usePageMeta(purpose.seo)

  return (
    <PageSections page="purpose" nav>
      <Section id="hero">
        <PageHero art="lattice" content={hero} breadcrumb={<Breadcrumb current={hero.title} />}>
          <Button cta={hero.primary} size="lg">
            <CalendarDays size={17} aria-hidden="true" /> {hero.primary.label}
          </Button>
          <Button cta={hero.secondary} variant="outline" size="lg">
            {hero.secondary.label} <ArrowRight size={17} aria-hidden="true" />
          </Button>
        </PageHero>
      </Section>
      <Section id="belief"><BeliefSection content={purpose.belief} /></Section>
      <Section id="principles"><PrinciplesSection content={purpose.principles} /></Section>
      <Section id="wellbeing"><WellbeingSection content={purpose.wellbeing} /></Section>
      <Section id="service"><ServiceSection content={purpose.service} /></Section>
      <Section id="journey"><PhotoGrid id="journey" art="sulfamethoxazole" content={purpose.journey} /></Section>
      <Section id="people"><PeopleSection content={purpose.people} /></Section>
      <Section id="cta" anchor="next"><StoryCTA content={purpose.cta} /></Section>
    </PageSections>
  )
}
