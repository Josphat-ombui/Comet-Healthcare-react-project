import ScienceArt from '../components/ScienceArt.jsx'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Lock, MapPin, Star, Phone, Mail, CalendarDays, Clock, ChevronLeft, BadgeCheck } from 'lucide-react'
import { api } from '../lib/api.js'
import { useContent } from '../context/ContentContext.jsx'
import { withProfile } from '../lib/experts.js'
import { contactHref } from '../lib/site.js'
import { IS_PREVIEW } from '../lib/preview.js'
import { Reveal } from '../components/home/motion.jsx'
import Photo from '../components/ui/Photo.jsx'
import PhotoPanel from '../components/PhotoPanel.jsx'
import PageHero from '../components/PageHero.jsx'
import Button from '../components/ui/Button.jsx'
import Badge from '../components/ui/Badge.jsx'
import { SkeletonBlock, SkeletonText } from '../components/ui/SmartImage.jsx'

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function scheduleLabel(schedules) {
  if (!schedules.length) return 'Currently reviewing schedules'
  const sorted = [...schedules].sort((a, b) => a.dayOfWeek - b.dayOfWeek)
  return sorted.map((s) => `${DAY_NAMES[s.dayOfWeek].slice(0, 3)} ${s.startTime}–${s.endTime}`).join(' · ')
}

export default function ExpertProfile() {
  const { slug } = useParams()
  const [provider, setProvider] = useState(null)
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { site } = useContent()
  const { profilePage } = site.experts
  const person = useMemo(() => withProfile(provider, site), [provider, site])

  useEffect(() => {
    setLoading(true)
    setError('')
    api
      .get(`/providers/${slug}`)
      .then((res) => {
        setProvider(res.provider)
        setSchedules(res.schedules)
      })
      .catch(() => setError('Expert not found.'))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <SkeletonBlock className="h-5 w-40" />
        <SkeletonBlock className="h-16 w-72" />
        <SkeletonText lines={4} className="max-w-xl" />
      </div>
    )
  }

  if (error || !person) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <h1 className="font-heading text-2xl font-bold text-ink mb-3">{error || 'Not found'}</h1>
        <Button to="/experts" variant="outline">
          <ChevronLeft size={16} aria-hidden="true" /> Back to experts
        </Button>
      </div>
    )
  }

  return (
    <div data-edit={IS_PREVIEW ? `profile.${person.slug}` : undefined}>
      <PageHero
        art="lattice"
        content={{
          eyebrow: profilePage.eyebrow,
          title: person.name,
          lead: [person.title, person.specialty].filter(Boolean).join(' · '),
        }}
      >
        <Button cta={{ label: profilePage.bookLabel, to: `/book/${person.slug}` }} size="lg">
          <CalendarDays size={17} aria-hidden="true" /> {profilePage.bookLabel}
        </Button>
        <Button cta={{ label: profilePage.backLabel, to: '/experts' }} variant="outline" size="lg">
          <ChevronLeft size={16} aria-hidden="true" /> {profilePage.backLabel}
        </Button>
      </PageHero>

      <section className="relative isolate overflow-clip py-16 lg:py-20">
        <ScienceArt kind="helix" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-10">
            <Reveal from="left" className="space-y-6">
              {/* Portrait card */}
              <div className="card p-6 sticky top-24">
                <div className="rounded-2xl overflow-hidden mb-5">
                  <Photo src={person.image} alt={`Portrait of ${person.name}`} sizes="(min-width: 1024px) 340px, 100vw" className="w-full h-72 object-cover" />
                </div>
                <div className="space-y-3.5 text-sm">
                  {person.location && <div className="flex items-start gap-3">
                    <MapPin size={17} className="text-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <div>
                      <div className="text-xs text-slate">Location</div>
                      <div className="font-semibold text-ink">{person.location}</div>
                    </div>
                  </div>}
                  {(person.rating || person.reviewsCount) && <div className="flex items-start gap-3">
                    <Star size={17} className="text-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <div>
                      <div className="text-xs text-slate">Rating</div>
                      <div className="font-semibold text-ink">
                        {[person.rating, person.reviewsCount && `${person.reviewsCount} consultations`].filter(Boolean).join(' · ')}
                      </div>
                    </div>
                  </div>}
                  {person.phone && (
                    <div className="flex items-start gap-3">
                      <Phone size={17} className="text-primary mt-0.5 shrink-0" aria-hidden="true" />
                      <a href={contactHref(person.phone)} className="font-semibold text-ink hover:text-primary">{person.phone}</a>
                    </div>
                  )}
                  {person.email && (
                    <div className="flex items-start gap-3">
                      <Mail size={17} className="text-primary mt-0.5 shrink-0" aria-hidden="true" />
                      <a href={`mailto:${person.email}`} className="font-semibold text-ink hover:text-primary break-all">{person.email}</a>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <Clock size={17} className="text-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <div>
                      <div className="text-xs text-slate">Availability</div>
                      <div className="font-semibold text-ink leading-relaxed">{scheduleLabel(schedules)}</div>
                    </div>
                  </div>
                </div>
                <Button cta={{ label: profilePage.bookLabel, to: `/book/${person.slug}` }} block size="md" className="mt-6">
                  {profilePage.bookLabel}
                </Button>
                <Button cta={{ label: profilePage.messageLabel, to: `/contact?to=${person.slug}#message` }} variant="outline" block size="md" className="mt-3">
                  <Lock size={15} aria-hidden="true" /> {profilePage.messageLabel}
                </Button>
              </div>
            </Reveal>

            <div className="lg:col-span-2 space-y-8">
              <Reveal delay={0.1} className="card p-8">
                <div className="flex flex-wrap items-center gap-3 mb-5">
                  <h2 className="font-heading text-2xl font-bold text-ink">About {person.name.split(' ')[0]}</h2>
                  {person.specialty && <Badge tone="primary">{person.specialty}</Badge>}
                  {person.yearsExperience && (
                    <Badge tone="success">
                      <BadgeCheck size={13} aria-hidden="true" /> {person.yearsExperience}+ years
                    </Badge>
                  )}
                </div>
                <p className="text-slate leading-relaxed">{person.bio}</p>
              </Reveal>

              <Reveal delay={0.2} className="card p-8">
                <h2 className="font-heading text-2xl font-bold text-ink mb-4">{profilePage.expectTitle}</h2>
                <ul className="space-y-3">
                  {profilePage.expectPoints.map((point, i) => (
                    <li key={i} className="flex items-start gap-3 text-slate text-sm leading-relaxed">
                      <CalendarDays size={16} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 pt-6 border-t border-mist/70">
                  <Link to={`/book/${person.slug}`} className="link-underline">
                    {profilePage.availabilityLabel} <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <PhotoPanel
        art="tablets"
        id="expect"
        muted
        content={{ ...site.book.expect, link: { label: profilePage.bookLabel, to: `/book/${person.slug}` } }}
      />
    </div>
  )
}