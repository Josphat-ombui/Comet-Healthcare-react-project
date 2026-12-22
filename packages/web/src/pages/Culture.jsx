import { ArrowRight, Users } from 'lucide-react'
import { useContent } from '../context/ContentContext.jsx'
import usePageMeta from '../lib/usePageMeta.js'
import Breadcrumb from '../components/Breadcrumb.jsx'
import PageHero from '../components/PageHero.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import PhotoGrid from '../components/PhotoGrid.jsx'
import Button from '../components/ui/Button.jsx'
import PeopleVision from '../components/culture/PeopleVision.jsx'
import CultureMatters from '../components/culture/CultureMatters.jsx'
import PeopleSpotlight from '../components/culture/PeopleSpotlight.jsx'
import FocusTabs from '../components/story/FocusTabs.jsx'
import StoryCTA from '../components/story/StoryCTA.jsx'
import ValuesSection from '../components/story/ValuesSection.jsx'

export default function Culture() {
  const { culture } = useContent().site
  const { hero } = culture
  usePageMeta(culture.seo)

  return (
    <PageSections page="culture" nav>
      <Section id="hero">
        <PageHero art="carbon" content={hero} breadcrumb={<Breadcrumb about current={hero.title} />}>
          <Button cta={hero.primary} size="lg">
            <Users size={17} aria-hidden="true" /> {hero.primary.label}
          </Button>
          <Button cta={hero.secondary} variant="outline" size="lg">
            {hero.secondary.label} <ArrowRight size={17} aria-hidden="true" />
          </Button>
        </PageHero>
      </Section>
      <Section id="peopleVision" anchor="people-vision"><PeopleVision content={culture.peopleVision} /></Section>
      <Section id="culture"><CultureMatters content={culture.culture} /></Section>
      <Section id="day"><PhotoGrid id="day" art="tablets" content={culture.day} /></Section>
      <Section id="focus"><FocusTabs content={culture.focus} /></Section>
      <Section id="values"><ValuesSection content={culture.values} /></Section>
      <Section id="people"><PeopleSpotlight content={culture.people} /></Section>
      <Section id="cta" anchor="next"><StoryCTA content={culture.cta} /></Section>
    </PageSections>
  )
}
