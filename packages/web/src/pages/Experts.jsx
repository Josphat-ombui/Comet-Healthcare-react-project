import ScienceArt from '../components/ScienceArt.jsx'
import { useMemo, useState } from 'react'
import { Search, MapPin, SlidersHorizontal, X } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import { Reveal } from '../components/home/motion.jsx'
import ExpertCard from '../components/ExpertCard.jsx'
import { Select, Input } from '../components/ui/Field.jsx'
import Button from '../components/ui/Button.jsx'
import { ArrowRight } from 'lucide-react'
import Story from '../components/experts/Story.jsx'
import Purpose from '../components/experts/Purpose.jsx'
import HowWeWork from '../components/experts/HowWeWork.jsx'
import MissionVision from '../components/experts/MissionVision.jsx'
import Services from '../components/experts/Services.jsx'
import Leadership from '../components/experts/Leadership.jsx'
import ExpertCTA from '../components/experts/ExpertCTA.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import { useContent } from '../context/ContentContext.jsx'
import { useExperts } from '../lib/useExperts.js'
import usePageMeta from '../lib/usePageMeta.js'

const optionsFrom = (experts, key) => [...new Set(experts.map((expert) => expert[key]).filter(Boolean))].sort()

export default function Experts() {
  const content = useContent().site.experts
  const { hero } = content
  usePageMeta(content.seo)
  const [query, setQuery] = useState('')
  const [specialty, setSpecialty] = useState('')
  const [location, setLocation] = useState('')
  const { experts } = useExperts()

  const items = useMemo(() => {
    const term = query.trim().toLowerCase()
    return experts.filter((expert) =>
      (!specialty || expert.specialty === specialty)
      && (!location || expert.location === location)
      && [expert.name, expert.title, expert.specialty, expert.location, expert.bio].join(' ').toLowerCase().includes(term))
  }, [experts, query, specialty, location])

  const hasFilters = query.trim() || specialty || location

  return (
    <PageSections page="experts">
      <Section id="hero">
        <PageHero art="chlorpheniramine" content={hero}>
          <Button cta={hero.primary} size="lg">
            {hero.primary.label} <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </PageHero>
      </Section>

      <Section id="story"><Story content={content.story} /></Section>
      <Section id="purpose"><Purpose content={content.purpose} /></Section>
      <Section id="how"><HowWeWork content={content.how} /></Section>
      <Section id="missionVision"><MissionVision content={content.missionVision} /></Section>
      <Section id="services"><Services content={content.services} /></Section>
      <Section id="leadership"><Leadership content={content.leadership} /></Section>

      <Section id="directory" fixed>
      <section id="expert-directory" className="relative isolate overflow-clip scroll-mt-24 bg-cream py-16 lg:py-20">
        <ScienceArt kind="ibuprofen" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-10 max-w-2xl">
            <span className="eyebrow">{content.directory.eyebrow}</span>
            <h2 className="mt-3 font-heading text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
              {content.directory.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate sm:text-[15px]">
              {content.directory.lead}
            </p>
          </Reveal>

          {/* Filter bar */}
          <div className="card p-4 sm:p-5 mb-10 relative z-10">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
              <label className="sm:col-span-2 lg:col-span-2">
                <span className="label">
                  <Search size={13} className="inline mr-1 text-primary" aria-hidden="true" /> Search
                </span>
                <Input
                  type="search"
                  placeholder="Name, specialty, keyword…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search experts"
                />
              </label>
              <label>
                <span className="label">
                  <SlidersHorizontal size={13} className="inline mr-1 text-primary" aria-hidden="true" /> Specialty
                </span>
                <Select value={specialty} onChange={(e) => setSpecialty(e.target.value)} aria-label="Filter by specialty">
                  <option value="">All specialties</option>
                  {optionsFrom(experts, 'specialty').map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
              </label>
              <label>
                <span className="label">
                  <MapPin size={13} className="inline mr-1 text-primary" aria-hidden="true" /> Location
                </span>
                <Select value={location} onChange={(e) => setLocation(e.target.value)} aria-label="Filter by location">
                  <option value="">All locations</option>
                  {optionsFrom(experts, 'location').map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </Select>
              </label>
            </div>
            {hasFilters && (
              <div className="mt-3 flex justify-between items-center">
                <p className="text-sm text-slate" role="status">
                  {items.length} {items.length === 1 ? 'expert' : 'experts'} match your filters
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setQuery('')
                    setSpecialty('')
                    setLocation('')
                  }}
                >
                  <X size={14} aria-hidden="true" /> Clear filters
                </Button>
              </div>
            )}
          </div>

          {/* Directory grid */}
          <Reveal className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((expert) => <ExpertCard key={expert.id} expert={expert} />)}
          </Reveal>

          {items.length === 0 && (
            <p className="text-center text-slate py-12">No experts match those filters yet.</p>
          )}
        </div>
      </section>

      </Section>

      <Section id="cta"><ExpertCTA content={content.cta} /></Section>
    </PageSections>
  )
}