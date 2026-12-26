import { Star } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import PhotoPanel from '../components/PhotoPanel.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import ScienceArt from '../components/art/ScienceArt.jsx'
import Button from '../components/ui/Button.jsx'
import { Block, wrap } from '../components/ui/Layout.jsx'
import CTASection from '../components/CTASection.jsx'
import { useContent } from '../context/ContentContext.jsx'
import usePageMeta from '../lib/usePageMeta.js'

function Stars({ rating }) {
  const count = Math.min(5, Math.round(Number(rating)) || 0)
  if (!count) return null
  return (
    <div className="mt-3 flex gap-0.5" role="img" aria-label={`${count} out of 5 stars`}>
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
        <Block>
          <div className={wrap}>
            <ul className="divide-y divide-mist">
              {list.items.map((t, i) => (
                <li key={i} className="py-10 first:pt-0 last:pb-0">
                  <figure className="grid gap-x-8 gap-y-5 lg:grid-cols-12">
                    <blockquote className="font-heading text-2xl font-medium leading-snug tracking-tight sm:text-3xl lg:col-span-8">“{t.quote}”</blockquote>
                    <figcaption className="lg:col-span-3 lg:col-start-10 lg:mt-1.5">
                      <p className="font-semibold">{t.name}</p>
                      <p className="soft mt-1">{t.role}</p>
                      <Stars rating={t.rating} />
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
            {list.items.length === 0 && <p className="max-w-3xl font-heading text-2xl font-medium leading-snug tracking-tight sm:text-4xl">{list.emptyNote}</p>}
            {list.items.length === 0 && <ScienceArt kind="record" className="mt-10 w-44" />}
          </div>
        </Block>
      </Section>
      <Section id="expect"><PhotoPanel id="expect" art="schedule" content={book.expect} /></Section>
      <Section id="finalCta"><CTASection /></Section>
    </PageSections>
  )
}