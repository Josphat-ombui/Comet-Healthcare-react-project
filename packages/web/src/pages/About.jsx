import PageHero from '../components/PageHero.jsx'
import PhotoGrid from '../components/PhotoGrid.jsx'
import SplitStory from '../components/SplitStory.jsx'
import CTASection from '../components/CTASection.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import { Reveal } from '../components/home/motion.jsx'
import ScienceArt from '../components/art/ScienceArt.jsx'
import Button from '../components/ui/Button.jsx'
import { Block, Facts, Head, Rows, TextLink, wrap } from '../components/ui/Layout.jsx'
import { useContent } from '../context/ContentContext.jsx'
import usePageMeta from '../lib/usePageMeta.js'
import { contactHref } from '../lib/site.js'

export default function About() {
  const { about, global } = useContent().site
  const { hero, story, journey, values, credentials } = about

  usePageMeta(about.seo)

  return (
    <PageSections page="about">
      <Section id="hero"><PageHero art="ibuprofen" content={hero} /></Section>

      <Section id="story">
        <SplitStory id="story" art="paddle" content={story} ratio="aspect-[3/2]" side={<Facts items={story.stats} className="mt-10 grid-cols-2" />}>
          <TextLink cta={story.link} className="mt-8" />
        </SplitStory>
      </Section>

      <Section id="journey">
        <Block id="journey" labelledBy="journey-title" tone="tint">
          <div className={wrap}>
            <Head id="journey-title" eyebrow={journey.eyebrow} title={journey.title} art="tablets" />
            <ol className="mt-10 lg:mt-14">
              {journey.items.map((m, i) => (
                <li key={`${m.year}-${i}`}>
                  <Reveal className="grid gap-x-8 gap-y-2 border-t border-ink/15 py-7 md:grid-cols-12 md:items-baseline lg:py-9">
                    <span className="font-heading text-5xl font-medium leading-none tracking-tight tabular-nums text-primary sm:text-6xl md:col-span-3 lg:text-7xl">{m.year}</span>
                    <h3 className="text-xl font-semibold leading-snug max-md:mt-2 sm:text-2xl md:col-span-4">{m.title}</h3>
                    <p className="soft leading-relaxed md:col-span-5">{m.desc}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </Block>
      </Section>

      <Section id="values">
        <Block id="values" labelledBy="values-title">
          <div className={wrap}>
            <Head id="values-title" eyebrow={values.eyebrow} title={values.title} link={values.link} art="control" />
            <Rows items={values.items} className="mt-10 lg:mt-14" />
          </div>
        </Block>
      </Section>

      <Section id="plant"><PhotoGrid id="plant" art="plan" content={about.plant} muted /></Section>

      <Section id="credentials">
        <Block labelledBy="credentials-title">
          <div className={`${wrap} grid gap-x-8 gap-y-14 lg:grid-cols-12`}>
            <div className="lg:col-span-7">
              <h2 id="credentials-title" className="text-2xl font-semibold sm:text-3xl">{credentials.title}</h2>
              <Rows narrow items={credentials.items} className="mt-6" />
            </div>
            <Reveal className="lg:col-span-4 lg:col-start-9">
              <h2 className="text-2xl font-semibold sm:text-3xl">{credentials.contactTitle}</h2>
              <address className="soft mt-6 space-y-3 border-t border-ink/15 pt-6 text-lg not-italic leading-relaxed">
                <p className="font-semibold text-ink">{global.legalName}</p>
                <p>{global.address}</p>
                <p>{global.poBox}</p>
                <p><a href={contactHref(global.phone)} className="tap font-semibold text-ink hover:text-primary hover:underline">{global.phone}</a></p>
                <p><a href={contactHref(global.email, 'mailto')} className="tap wrap-anywhere font-semibold text-ink hover:text-primary hover:underline">{global.email}</a></p>
                <p className="text-base">{global.hours}</p>
              </address>
              <Button cta={credentials.button} size="lg" className="mt-7">{credentials.button.label}</Button>
              <ScienceArt kind="filling" className="mt-10" />
            </Reveal>
          </div>
        </Block>
      </Section>

      <Section id="finalCta"><CTASection /></Section>
    </PageSections>
  )
}
