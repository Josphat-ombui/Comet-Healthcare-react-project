import ScienceArt from '../components/ScienceArt.jsx'
import { Link } from '../components/ui/SmartLink.jsx'
import { ArrowRight } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import PhotoGrid from '../components/PhotoGrid.jsx'
import SectionReveal from '../components/SectionReveal'
import { Reveal, Stagger, StaggerItem } from '../components/home/motion.jsx'
import Button from '../components/ui/Button.jsx'
import Photo from '../components/ui/Photo.jsx'
import CTASection from '../components/CTASection'
import { Icon } from '../lib/icons.jsx'
import { useContent } from '../context/ContentContext.jsx'
import usePageMeta from '../lib/usePageMeta.js'
import { contactHref } from '../lib/site.js'
import PageSections, { Section } from '../components/PageSections.jsx'

export default function About() {
  const { about, global } = useContent().site
  const { hero, story, journey, values, credentials } = about

  usePageMeta(about.seo)

  return (
    <PageSections page="about">
      <Section id="hero"><PageHero art="ibuprofen" content={hero} /></Section>

      <Section id="story">
      <section className="relative isolate overflow-clip py-16 sm:py-20 lg:py-28">
        <ScienceArt kind="lattice" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-6">
                <span className="eyebrow">{story.eyebrow}</span>
                <h2 className="text-3xl md:text-4xl font-bold text-ink font-heading leading-tight">
                  {story.title}
                </h2>
                {story.paragraphs.map((p, i) => (
                  <p key={i} className="text-slate leading-relaxed">{p}</p>
                ))}
                <Link
                  cta={story.link}
                  className="tap group inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-primary-strong"
                >
                  {story.link.label}
                  <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  {story.stats.map((stat, i) => (
                    <div key={i} className="bg-cream p-6 rounded-2xl text-center">
                      <Icon name={stat.icon} size={28} className="text-primary mx-auto mb-3" />
                      <div className="text-3xl font-bold text-ink font-heading">{stat.value}</div>
                      <div className="text-sm text-slate mt-1">{stat.label}</div>
                    </div>
                  ))}
                </div>
                <div className="rounded-2xl overflow-hidden">
                  <Photo src={story.image} alt={story.imageAlt} sizes="(min-width: 1024px) 600px, 100vw" className="aspect-[3/2] w-full object-cover" />
                </div>
              </div>
            </div>
          </SectionReveal>
        </div>
      </section>

      </Section>

      <Section id="journey">
      <section className="relative isolate overflow-clip py-16 sm:py-20 lg:py-28 bg-cream">
        <ScienceArt kind="sulfamethoxazole" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="text-center mb-16">
              <span className="eyebrow">{journey.eyebrow}</span>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-ink mt-3 font-heading">{journey.title}</h2>
            </div>
          </SectionReveal>
          <Stagger from="flip" as="ol" className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {journey.items.map((m, i) => (
              <StaggerItem as="li" key={`${m.year}-${i}`} className="line-draw pt-6">
                <span className="text-3xl font-medium text-primary">{m.year}</span>
                <h3 className="mt-2 text-lg font-semibold text-ink">{m.title}</h3>
                <p className="mt-2 leading-relaxed text-slate">{m.desc}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      </Section>

      <Section id="values">
      <section className="relative isolate overflow-clip py-16 sm:py-20 lg:py-28">
        <ScienceArt kind="carbon" at="top-left" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="text-center mb-16">
              <span className="eyebrow">{values.eyebrow}</span>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-ink mt-3 font-heading">{values.title}</h2>
              <Link
                cta={values.link}
                className="tap group mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-primary-strong"
              >
                {values.link.label}
                <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </SectionReveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.items.map((v, i) => (
              <SectionReveal key={`${v.title}-${i}`} delay={i * 100}>
                <div className="lift lift-line bg-white p-8 rounded-2xl hover:shadow-card-hover transition-all duration-300 border border-mist text-center">
                  <div className="icon-tile w-16 h-16 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-5">
                    <Icon name={v.icon} size={28} className="text-primary" />
                  </div>
                  <h3 className="text-xl font-bold text-ink mb-3 font-heading">{v.title}</h3>
                  <p className="text-slate text-sm leading-relaxed">{v.desc}</p>
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      </Section>

      <Section id="plant"><PhotoGrid id="plant" art="paracetamol" content={about.plant} muted /></Section>

      <Section id="credentials">
      <section className="relative isolate overflow-clip py-16 lg:py-24" aria-labelledby="credentials-title">
        <ScienceArt kind="trace" at="bottom-right" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <Reveal from="left">
            <h2 id="credentials-title" className="text-2xl font-semibold text-ink sm:text-3xl">{credentials.title}</h2>
            <ul className="mt-6 divide-y divide-mist border-y border-mist">
              {credentials.items.map((item, i) => (
                <li key={i} className="flex items-start gap-4 py-5">
                  <Icon name={item.icon} size={22} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <h3 className="font-semibold text-ink">{item.title}</h3>
                    <p className="mt-1 text-[0.9375rem] leading-relaxed text-slate">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal from="right" delay={0.1}>
            <h2 className="text-2xl font-semibold text-ink sm:text-3xl">{credentials.contactTitle}</h2>
            <address className="mt-6 space-y-3 border-l-4 border-primary bg-ice p-6 not-italic leading-relaxed text-slate sm:p-8">
              <p className="text-lg font-semibold text-ink">{global.legalName}</p>
              <p>{global.address}</p>
              <p>{global.poBox}</p>
              <p><a href={contactHref(global.phone)} className="tap font-semibold text-primary hover:underline">{global.phone}</a></p>
              <p><a href={contactHref(global.email, 'mailto')} className="tap wrap-anywhere font-semibold text-primary hover:underline">{global.email}</a></p>
              <p className="text-sm">{global.hours}</p>
            </address>
            <Button cta={credentials.button} className="mt-6">{credentials.button.label} <ArrowRight size={16} aria-hidden="true" /></Button>
          </Reveal>
        </div>
      </section>

      </Section>

      <Section id="finalCta"><CTASection /></Section>
    </PageSections>
  )
}
