import ScienceArt from '../components/ScienceArt.jsx'
import { Star, Quote } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import PhotoPanel from '../components/PhotoPanel.jsx'
import SectionReveal from '../components/SectionReveal.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import Button from '../components/ui/Button.jsx'
import CTASection from '../components/CTASection.jsx'
import { useContent } from '../context/ContentContext.jsx'
import usePageMeta from '../lib/usePageMeta.js'

function Stars({ rating }) {
  const count = Math.min(5, Math.round(Number(rating)) || 0)
  if (!count) return null
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: count }).map((_, s) => (
        <Star key={s} size={14} className="text-primary fill-secondary" aria-hidden="true" />
      ))}
    </div>
  )
}

export default function Testimonials() {
  const { testimonials, book } = useContent().site
  const { hero, list } = testimonials

  usePageMeta(testimonials.seo)

  return (
    <PageSections page="testimonials">
      <Section id="hero">
        <PageHero art="ibuprofen" content={hero}>
          <Button cta={hero.primary} size="lg">{hero.primary.label}</Button>
        </PageHero>
      </Section>

      <Section id="list">
      <section className="relative isolate overflow-clip py-16 sm:py-20 lg:py-24 bg-cream">
        <ScienceArt kind="lattice" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.items.map((t, i) => (
                  <SectionReveal key={i} delay={(i % 3) * 80}>
                    <figure className="lift lift-line card card-hover p-7 h-full flex flex-col">
                      <Quote size={24} className="text-primary mb-3" aria-hidden="true" />
                      <blockquote className="text-sm text-ink/85 leading-relaxed flex-1">"{t.quote}"</blockquote>
                      <figcaption className="mt-5 pt-4 border-t border-mist/70 flex items-center justify-between">
                        <div>
                          <div className="text-sm font-bold text-ink">{t.name}</div>
                          <div className="text-xs text-slate mt-0.5">{t.role}</div>
                        </div>
                        <Stars rating={t.rating} />
                      </figcaption>
                    </figure>
                  </SectionReveal>
                ))}
          </div>
          {list.items.length === 0 && <SectionReveal><p className="text-center text-slate">{list.emptyNote}</p></SectionReveal>}
        </div>
      </section>
      </Section>
      <Section id="expect"><PhotoPanel id="expect" art="carbon" content={book.expect} /></Section>
      <Section id="finalCta"><CTASection /></Section>
    </PageSections>
  )
}