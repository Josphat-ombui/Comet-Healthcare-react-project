import { ArrowRight, CalendarDays } from 'lucide-react'
import { useContent } from '../context/ContentContext.jsx'
import usePageMeta from '../lib/usePageMeta.js'
import Breadcrumb from '../components/Breadcrumb.jsx'
import PageHero from '../components/PageHero.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import PhotoPanel from '../components/PhotoPanel.jsx'
import Button from '../components/ui/Button.jsx'
import MissionStatement from '../components/mission/MissionStatement.jsx'
import VisionStatement from '../components/mission/VisionStatement.jsx'
import FocusTabs from '../components/story/FocusTabs.jsx'
import StoryCTA from '../components/story/StoryCTA.jsx'
import ValuesSection from '../components/story/ValuesSection.jsx'

export default function Mission() {
  const { mission } = useContent().site
  const { hero } = mission
  usePageMeta(mission.seo)

  return (
    <PageSections page="mission" nav>
      <Section id="hero">
        <PageHero art="sulfamethoxazole" content={hero} breadcrumb={<Breadcrumb about current={hero.title} />}>
          <Button cta={hero.primary} size="lg">
            <CalendarDays size={17} aria-hidden="true" /> {hero.primary.label}
          </Button>
          <Button cta={hero.secondary} variant="outline" size="lg">
            {hero.secondary.label} <ArrowRight size={17} aria-hidden="true" />
          </Button>
        </PageHero>
      </Section>
      <Section id="mission"><MissionStatement content={mission.mission} /></Section>
      <Section id="vision"><VisionStatement content={mission.vision} /></Section>
      <Section id="values"><ValuesSection content={mission.values} /></Section>
      <Section id="focus"><FocusTabs content={mission.focus} /></Section>
      <Section id="promise"><PhotoPanel id="promise" art="glass" content={mission.promise} reverse /></Section>
      <Section id="cta" anchor="next"><StoryCTA content={mission.cta} /></Section>
    </PageSections>
  )
}
