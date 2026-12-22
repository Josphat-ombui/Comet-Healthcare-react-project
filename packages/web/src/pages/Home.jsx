import { useContent } from '../context/ContentContext.jsx'
import usePageMeta from '../lib/usePageMeta.js'
import PageSections, { Section } from '../components/PageSections.jsx'
import Hero from '../components/home/Hero.jsx'
import TrustBar from '../components/home/TrustBar.jsx'
import QuickLinks from '../components/home/QuickLinks.jsx'
import Solutions from '../components/home/Solutions.jsx'
import Impact from '../components/home/Impact.jsx'
import Innovations from '../components/home/Innovations.jsx'
import Experts from '../components/home/Experts.jsx'
import WhyChooseUs from '../components/home/WhyChooseUs.jsx'
import Insights from '../components/home/Insights.jsx'
import CTASection from '../components/CTASection.jsx'
import PhotoPanel from '../components/PhotoPanel.jsx'
import ProductRange from '../components/ProductRange.jsx'

export default function Home() {
  const { home, products } = useContent().site
  usePageMeta({ ...home.seo, wholeTitle: true })

  return (
    <PageSections page="home">
      <Section id="hero"><Hero content={home.hero} /></Section>
      <Section id="trust"><TrustBar content={home.trust} /></Section>
      <Section id="next"><QuickLinks content={home.next} /></Section>
      <Section id="valueProps"><Solutions content={home.valueProps} /></Section>
      <Section id="range"><ProductRange art="paracetamol" content={home.range} items={products.range.items} link={home.range.link} compact muted /></Section>
      <Section id="impact"><Impact content={home.impact} /></Section>
      <Section id="innovations"><Innovations content={home.innovations} /></Section>
      <Section id="plant"><PhotoPanel id="plant" art="tablets" content={home.plant} /></Section>
      <Section id="experts"><Experts content={home.experts} /></Section>
      <Section id="whyUs"><WhyChooseUs content={home.whyUs} /></Section>
      <Section id="insights"><Insights content={home.insights} /></Section>
      <Section id="finalCta"><CTASection /></Section>
    </PageSections>
  )
}
