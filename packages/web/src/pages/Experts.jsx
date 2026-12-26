import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import People from '../components/people/People.jsx'
import { Select, Input } from '../components/ui/Field.jsx'
import Button from '../components/ui/Button.jsx'
import { Block, Head, wrap } from '../components/ui/Layout.jsx'
import Story from '../components/experts/Story.jsx'
import Purpose from '../components/experts/Purpose.jsx'
import HowWeWork from '../components/experts/HowWeWork.jsx'
import MissionVision from '../components/experts/MissionVision.jsx'
import Services from '../components/experts/Services.jsx'
import Leadership from '../components/experts/Leadership.jsx'
import ExpertCTA from '../components/experts/ExpertCTA.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import { useContent } from '../context/ContentContext.jsx'
import { peopleGroups } from '../lib/experts.js'
import usePageMeta from '../lib/usePageMeta.js'

const optionsFrom = (people, key) => [...new Set(people.map((person) => person[key]).filter(Boolean))].sort()

export default function Experts() {
  const { site } = useContent()
  const content = site.experts
  const { hero } = content
  const { search } = content.directory
  usePageMeta(content.seo)
  const [query, setQuery] = useState('')
  const [specialty, setSpecialty] = useState('')
  const [location, setLocation] = useState('')

  const { leaders, team } = useMemo(() => peopleGroups(site), [site])
  const everyone = [...leaders, ...team]
  const term = query.trim().toLowerCase()
  const hasFilters = term || specialty || location
  // Leaders have their own section above, but a search looks through everyone.
  const items = !hasFilters ? team : everyone.filter((person) =>
    (!specialty || person.specialty === specialty)
    && (!location || person.location === location)
    && [person.name, person.title, person.specialty, person.location, person.bio, person.bioMore].join(' ').toLowerCase().includes(term))

  return (
    <PageSections page="experts">
      <Section id="hero">
        <PageHero content={hero}>
          <Button cta={hero.primary} size="lg">
            {hero.primary.label}
          </Button>
        </PageHero>
      </Section>

      <Section id="story"><Story content={content.story} /></Section>
      <Section id="purpose"><Purpose content={content.purpose} /></Section>
      <Section id="how"><HowWeWork content={content.how} /></Section>
      <Section id="missionVision"><MissionVision content={content.missionVision} /></Section>
      <Section id="services"><Services content={content.services} /></Section>
      <Section id="leadership"><Leadership content={content.leadership} /></Section>

      <Section id="directory">
      <Block id="our-team" labelledBy="our-team-title" tone={content.directory.tone}>
        <div className={wrap}>
          <Head id="our-team-title" eyebrow={content.directory.eyebrow} title={content.directory.title} lead={content.directory.lead} art={content.directory.art} />

          {/* Filter bar */}
          <div className="my-10 border-y border-ink/15 py-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
              <label className="sm:col-span-2 lg:col-span-2">
                <span className="label">{search.label}</span>
                <Input
                  type="search"
                  placeholder={search.placeholder}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search our people"
                />
              </label>
              <label>
                <span className="label">{search.specialty}</span>
                <Select value={specialty} onChange={(e) => setSpecialty(e.target.value)} aria-label="Filter by specialty">
                  <option value="">{search.allSpecialties}</option>
                  {optionsFrom(everyone, 'specialty').map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
              </label>
              <label>
                <span className="label">{search.location}</span>
                <Select value={location} onChange={(e) => setLocation(e.target.value)} aria-label="Filter by location">
                  <option value="">{search.allLocations}</option>
                  {optionsFrom(everyone, 'location').map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </Select>
              </label>
            </div>
            {hasFilters && (
              <div className="mt-3 flex justify-between items-center">
                <p className="text-sm text-slate" role="status">
                  {items.length} {items.length === 1 ? search.one : search.many}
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
                  <X size={14} aria-hidden="true" /> {search.clear}
                </Button>
              </div>
            )}
          </div>

          {/* Directory grid */}
          <People people={items} />

          {items.length === 0 && (
            <p className="text-center text-slate py-12">{search.none}</p>
          )}
        </div>
      </Block>
      </Section>

      <Section id="cta"><ExpertCTA content={content.cta} /></Section>
    </PageSections>
  )
}