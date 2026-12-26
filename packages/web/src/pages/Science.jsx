import ScienceArt from '../components/ScienceArt.jsx'
import PageHero from '../components/PageHero.jsx'
import PhotoGrid from '../components/PhotoGrid.jsx'
import SectionReveal from '../components/SectionReveal'
import CTASection from '../components/CTASection'
import { Icon } from '../lib/icons.jsx'
import { useContent } from '../context/ContentContext.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import Photo from '../components/ui/Photo.jsx'
import usePageMeta from '../lib/usePageMeta.js'

export default function Science() {
  const { science } = useContent().site
  const { hero, approach, feature } = science

  usePageMeta(science.seo)

  return (
    <PageSections page="science">
      <Section id="hero"><PageHero scene="laboratory" content={hero} /></Section>

      <Section id="approach">
      <section className="relative isolate overflow-clip py-16 sm:py-20 lg:py-28">
        <ScienceArt kind="sulfamethoxazole" at="bottom-right" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-ink font-heading">{approach.title}</h2>
              <p className="text-slate mt-4 max-w-2xl mx-auto">{approach.lead}</p>
            </div>
          </SectionReveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {approach.items.map((area, i) => (
              <SectionReveal key={`${area.title}-${i}`} delay={i * 100}>
                <div className="lift lift-line bg-white p-8 rounded-2xl hover:shadow-card-hover transition-all duration-300 border border-mist">
                  <div className="icon-tile w-14 h-14 bg-accent rounded-2xl flex items-center justify-center mb-5">
                    <Icon name={area.icon} size={26} className="text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-ink font-heading mb-3">{area.title}</h3>
                  <p className="text-slate text-sm leading-relaxed">{area.desc}</p>
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      </Section>

      <Section id="feature">
      <section className="relative isolate overflow-clip py-16 sm:py-20 lg:py-28 bg-cream">
        <ScienceArt kind="helix" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1">
                <div className="rounded-2xl overflow-hidden mb-6">
                  <Photo src={feature.image} alt={feature.imageAlt} sizes="(min-width: 1024px) 400px, 100vw" className="w-full h-48 object-cover" />
                </div>
                <h2 className="text-3xl font-bold text-ink font-heading mb-4">{feature.title}</h2>
                <p className="text-slate leading-relaxed mb-6">{feature.lead}</p>
                {feature.goal && (
                  <div className="bg-white p-6 rounded-2xl border border-mist">
                    <div className="flex items-center gap-3 mb-3">
                      <Icon name="trend" size={20} className="text-primary" />
                      <span className="font-semibold text-ink">{feature.goalTitle}</span>
                    </div>
                    <p className="text-sm text-slate">{feature.goal}</p>
                  </div>
                )}
              </div>
              <div className="lg:col-span-2 grid auto-rows-fr sm:grid-cols-2 gap-6">
                {feature.items.map((item, i) => (
                  <SectionReveal key={`${item.title}-${i}`} delay={i * 100} className="h-full">
                    <div className="lift lift-line h-full bg-white p-6 rounded-2xl hover:shadow-card-hover transition-all duration-300 border border-mist">
                      <div className="icon-tile w-10 h-10 bg-primary rounded-lg flex items-center justify-center mb-3">
                        <Icon name={item.icon} size={18} className="text-white" />
                      </div>
                      <h3 className="font-bold text-ink font-heading mb-2">{item.title}</h3>
                      <p className="text-slate text-sm">{item.desc}</p>
                    </div>
                  </SectionReveal>
                ))}
              </div>
            </div>
          </SectionReveal>
        </div>
      </section>

      </Section>

      <Section id="journey"><PhotoGrid id="laboratory" art="trace" content={science.journey} /></Section>

      <Section id="finalCta"><CTASection /></Section>
    </PageSections>
  )
}