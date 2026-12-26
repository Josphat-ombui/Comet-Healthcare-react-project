import PageHero from '../components/PageHero.jsx'
import PhotoGrid from '../components/PhotoGrid.jsx'
import CTASection from '../components/CTASection.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import { Reveal } from '../components/home/motion.jsx'
import ScienceArt from '../components/art/ScienceArt.jsx'
import { Block, ColumnHead, Columns, Figure, Head, Rows, wrap } from '../components/ui/Layout.jsx'
import { useContent } from '../context/ContentContext.jsx'
import usePageMeta from '../lib/usePageMeta.js'

export default function Science() {
  const { science } = useContent().site
  const { hero, approach, feature } = science

  usePageMeta(science.seo)

  return (
    <PageSections page="science">
      <Section id="hero"><PageHero content={hero} /></Section>

      <Section id="approach">
        <Block labelledBy="approach-title" tone={approach.tone}>
          <div className={wrap}>
            <Head id="approach-title" title={approach.title} lead={approach.lead} art={approach.art} />
            <Columns items={approach.items} className="mt-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-y-12" />
          </div>
        </Block>
      </Section>

      <Section id="feature">
        <Block labelledBy="feature-title" own="deep" tone={feature.tone}>
          <div className={`${wrap} grid gap-x-8 gap-y-10 lg:grid-cols-12`}>
            <Reveal className="lg:col-span-5">
              <ColumnHead id="feature-title" title={feature.title} />
              <p className="soft mt-5 max-w-md text-lg leading-relaxed">{feature.lead}</p>
              <Figure src={feature.image} alt={feature.imageAlt} sizes="(min-width: 1024px) 500px, 100vw" className="mt-10" />
              {feature.goal && <p className="mt-5 leading-relaxed"><span className="font-semibold">{feature.goalTitle}</span> <span className="soft">{feature.goal}</span></p>}
            </Reveal>
            <Rows narrow items={feature.items} className="lg:col-span-6 lg:col-start-7 lg:self-start" />
          </div>
          {/* The test, and the curve that it gives */}
          <div className={`${wrap} mt-14 grid items-end gap-x-8 gap-y-12 md:grid-cols-12 lg:mt-20`}>
            <ScienceArt kind={feature.art} className="w-full md:col-span-5" />
            <ScienceArt kind={feature.art2} className="w-full md:col-span-6 md:col-start-7" />
          </div>
        </Block>
      </Section>

      <Section id="journey"><PhotoGrid id="laboratory" content={science.journey} /></Section>

      <Section id="finalCta"><CTASection /></Section>
    </PageSections>
  )
}
