import PageHero from '../components/PageHero.jsx'
import PhotoGrid from '../components/PhotoGrid.jsx'
import CTA from '../components/CTASection.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import { Reveal } from '../components/home/motion.jsx'
import ScienceArt, { isLong } from '../components/art/ScienceArt.jsx'
import Button from '../components/ui/Button.jsx'
import { Block, ColumnHead, Columns, Figure, Head, Points, TextLink, wrap } from '../components/ui/Layout.jsx'
import { useContent } from '../context/ContentContext.jsx'
import { serviceDrawing } from '../lib/drawingFor.js'
import usePageMeta from '../lib/usePageMeta.js'

export default function Services() {
  const { services } = useContent().site
  const { hero, list, brief, how } = services

  usePageMeta(services.seo)

  return (
    <PageSections page="services">
      <Section id="hero">
        <PageHero content={hero}>
          <Button cta={hero.primary} size="lg">{hero.primary.label}</Button>
        </PageHero>
      </Section>

      <Section id="list">
        <Block tone={list.tone} className="py-6 lg:py-10">
          <ul className={`${wrap} divide-y divide-mist`}>
            {list.items.map((s, i) => (
              <li key={`${s.title}-${i}`} className="grid gap-x-8 gap-y-6 py-10 lg:grid-cols-12 lg:py-16">
                <Figure src={s.image} alt={s.alt} sizes="(min-width: 1024px) 520px, 100vw" className="lg:col-span-4" />
                <Reveal className="lg:col-span-5">
                  <h2 className="text-2xl font-semibold leading-tight sm:text-3xl lg:text-4xl">{s.title}</h2>
                  <p className="soft mt-3 max-w-xl text-lg leading-relaxed">{s.blurb}</p>
                  <Points items={s.bullets} className="mt-6 max-w-xl" />
                  <TextLink cta={s.link} className="mt-6" />
                </Reveal>
                <ScienceArt kind={s.art || serviceDrawing(s.icon)} className={`${isLong(s.art || serviceDrawing(s.icon)) ? '' : 'w-3/5'} sm:w-1/3 lg:col-span-3 lg:w-full lg:self-center lg:pl-4`} />
              </li>
            ))}
          </ul>
        </Block>
      </Section>

      <Section id="brief">
        <Block labelledBy="brief-title" own="brand" tone={brief.tone} className="py-14 lg:py-20">
          <div className={`${wrap} grid items-end gap-x-8 gap-y-8 lg:grid-cols-12`}>
            <Reveal className="lg:col-span-8">
              <ColumnHead id="brief-title" eyebrow={brief.eyebrow} title={brief.title} />
              <p className="soft mt-4 max-w-2xl text-lg leading-relaxed">{brief.lead}</p>
              <ScienceArt kind={brief.art} className="mt-8 w-40 sm:w-48" />
            </Reveal>
            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col lg:items-stretch">
              <Button cta={brief.primary} variant="onDeep" size="lg">{brief.primary.label}</Button>
              <Button cta={brief.secondary} variant="outlineLight" size="lg">{brief.secondary.label}</Button>
            </div>
          </div>
        </Block>
      </Section>

      <Section id="route"><PhotoGrid id="route" content={services.route} numbered /></Section>

      <Section id="how">
        <Block labelledBy="how-title" tone={how.tone}>
          <div className={wrap}>
            <Head id="how-title" title={how.title} art={how.art} />
            <Columns numbered items={how.items} className="mt-10 md:grid-cols-3" />
            <div className="mt-16 grid gap-x-8 gap-y-10 md:grid-cols-2">
              <div>
                <h3 className="text-xl font-semibold">{how.relyTitle}</h3>
                <Points items={how.relyPoints} className="mt-4" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">{how.industriesTitle}</h3>
                <p className="soft mt-4 max-w-lg text-lg leading-relaxed">{how.industriesBody}</p>
              </div>
            </div>
          </div>
        </Block>
      </Section>

      <Section id="finalCta"><CTA /></Section>
    </PageSections>
  )
}
