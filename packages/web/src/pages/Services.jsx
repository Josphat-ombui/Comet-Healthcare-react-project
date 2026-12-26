import ScienceArt from '../components/ScienceArt.jsx'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import SceneArt from '../components/SceneArt.jsx'
import PageHero from '../components/PageHero.jsx'
import PhotoGrid from '../components/PhotoGrid.jsx'
import Photo from '../components/ui/Photo.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import SectionReveal from '../components/SectionReveal.jsx'
import { Reveal, Stagger, StaggerItem } from '../components/home/motion.jsx'
import Button from '../components/ui/Button.jsx'
import CTA from '../components/CTASection.jsx'
import { Icon } from '../lib/icons.jsx'
import { useContent } from '../context/ContentContext.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import usePageMeta from '../lib/usePageMeta.js'

export default function Services() {
  const { services } = useContent().site
  const { hero, list, brief, how } = services

  usePageMeta(services.seo)

  return (
    <PageSections page="services">
      <Section id="hero">
        <PageHero scene="laboratory" content={hero}>
          <Button cta={hero.primary} size="lg">
            {hero.primary.label} <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </PageHero>
      </Section>

      <Section id="list">
      <section className="relative isolate overflow-clip py-16 sm:py-20 lg:py-24">
        <ScienceArt kind="lattice" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.items.map((s, i) => (
              <SectionReveal
                key={`${s.title}-${i}`}
                delay={(i % 3) * 80}
                className={i === list.items.length - 1 && i % 6 === 0 ? 'md:col-span-2 lg:col-span-3 [&>.card]:md:flex-row [&_img]:md:w-1/2' : ''}
              >
                <div className="lift lift-line card card-hover group flex h-full flex-col overflow-hidden">
                  <Photo
                    src={s.image}
                    alt={s.alt}
                    sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
                    className="aspect-[2/1] w-full object-cover transition-transform duration-700 ease-out-strong group-hover:scale-105"
                  />
                  <div className="relative flex flex-1 flex-col bg-white p-6 sm:p-7">
                  <Icon name={s.icon} size={28} className="mb-4 text-primary" aria-hidden="true" />
                  <h3 className="font-heading text-xl font-semibold text-ink mb-1.5">{s.title}</h3>
                  <p className="text-sm text-slate mb-4">{s.blurb}</p>
                  <ul className="space-y-2.5 mb-6 flex-1">
                    {s.bullets.map((item, b) => (
                      <li key={b} className="flex items-start gap-2.5 text-sm text-ink/80">
                        <CheckCircle2 size={16} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Button cta={s.link} variant="outline" size="sm" className="mt-auto">
                    {s.link.label} <ArrowRight size={14} aria-hidden="true" />
                  </Button>
                  </div>
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      </Section>

      <Section id="brief">
      <section className="relative isolate overflow-clip pb-20">
        <ScienceArt kind="carbon" at="bottom-left" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal from="zoom" className="relative overflow-hidden rounded-3xl border border-primary/10 bg-ice glow p-6 shadow-card sm:p-10 lg:p-14">
            <SceneArt scene="calendar" className="mx-auto mb-4 w-56 md:absolute md:right-8 md:top-1/2 md:mb-0 md:w-64 md:-translate-y-1/2 lg:right-14 lg:w-80" />
            <div className="relative md:pr-72 lg:pr-96">
              <SectionHeading
                eyebrow={brief.eyebrow}
                title={brief.title}
                lead={brief.lead}
              />
              <div className="mt-8 flex flex-wrap gap-3">
                <Button cta={brief.primary} variant="primary" size="md">
                  {brief.primary.label} <ArrowRight size={16} aria-hidden="true" />
                </Button>
                <Button cta={brief.secondary} variant="outline" size="md">
                  {brief.secondary.label}
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      </Section>

      <Section id="route"><PhotoGrid id="route" art="cetirizine" content={services.route} numbered muted /></Section>

      <Section id="how">
      <section className="relative isolate overflow-clip py-16 lg:py-24" aria-labelledby="how-title">
        <ScienceArt kind="paracetamol" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal><SectionHeading id="how-title" title={how.title} /></Reveal>
          <Stagger as="ol" className="mt-10 grid gap-8 md:grid-cols-3">
            {how.items.map((step, i) => (
              <StaggerItem as="li" key={i} className="line-draw pt-6">
                <span className="text-3xl font-medium text-primary">{i + 1}</span>
                <h3 className="mt-2 text-xl font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-slate">{step.desc}</p>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mt-12 grid gap-8 rounded-3xl bg-ice glow p-6 sm:p-10 md:grid-cols-2">
            <div>
              <h3 className="text-xl font-semibold text-ink">{how.relyTitle}</h3>
              <ul className="mt-4 space-y-3 text-slate">
                {how.relyPoints.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 size={19} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-ink">{how.industriesTitle}</h3>
              <p className="mt-4 leading-relaxed text-slate">
                {how.industriesBody}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      </Section>

      <Section id="finalCta"><CTA /></Section>
    </PageSections>
  )
}
