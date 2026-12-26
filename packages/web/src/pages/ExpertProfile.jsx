import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ChevronLeft, Mail } from 'lucide-react'
import { api } from '../lib/api.js'
import { useContent } from '../context/ContentContext.jsx'
import { ROUTES } from '../lib/navigation.js'
import { withProfile } from '../lib/experts.js'
import { contactHref } from '../lib/site.js'
import { IS_PREVIEW } from '../lib/preview.js'
import usePageMeta from '../lib/usePageMeta.js'
import PhotoPanel from '../components/PhotoPanel.jsx'
import PageHero from '../components/PageHero.jsx'
import Button from '../components/ui/Button.jsx'
import { Block, Figure, Points, TextLink, wrap } from '../components/ui/Layout.jsx'
import { SkeletonBlock, SkeletonText } from '../components/ui/SmartImage.jsx'

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function scheduleLabel(schedules, noHours) {
  if (!schedules.length) return noHours
  const sorted = [...schedules].sort((a, b) => a.dayOfWeek - b.dayOfWeek)
  return sorted.map((s) => `${DAY_NAMES[s.dayOfWeek].slice(0, 3)} ${s.startTime}–${s.endTime}`).join(' · ')
}

const shorten = (text, max = 155) => (text.length <= max ? text : `${text.slice(0, text.lastIndexOf(' ', max - 1))}…`)

export default function ExpertProfile() {
  const { slug } = useParams()
  const [provider, setProvider] = useState(null)
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { site } = useContent()
  const { profilePage } = site.experts
  const person = useMemo(() => withProfile(provider, site), [provider, site])
  // The same words the server gives search engines for this person.
  const entry = site.experts.profiles.items.find((item) => item.slug === slug)
  usePageMeta({
    title: entry ? [entry.name, entry.title].filter(Boolean).join(', ') : undefined,
    description: entry?.bio ? shorten(entry.bio) : undefined,
  })

  useEffect(() => {
    setLoading(true)
    setError('')
    api
      .get(`/providers/${slug}`)
      .then((res) => {
        setProvider(res.provider)
        setSchedules(res.schedules)
      })
      .catch(() => setError('Profile not found.'))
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
        <Button to={ROUTES.experts} variant="outline">
          <ChevronLeft size={16} aria-hidden="true" /> Back to our people
        </Button>
      </div>
    )
  }

  const words = profilePage.facts
  const facts = [
    [person.location, words.location],
    [[person.rating, person.reviewsCount && `${person.reviewsCount} ${words.consultations}`].filter(Boolean).join(', '), words.stars],
    [person.phone && <a key="phone" href={contactHref(person.phone)} className="tap hover:text-primary hover:underline">{person.phone}</a>, words.call],
    [person.yearsExperience && `${person.yearsExperience}+ ${words.years}`, words.experience],
    [scheduleLabel(schedules, words.noHours), words.availability],
  ].filter(([value]) => value)

  return (
    <div data-edit={IS_PREVIEW ? `profile.${person.slug}` : undefined}>
      <PageHero
        content={{
          art: profilePage.art,
          eyebrow: profilePage.eyebrow,
          title: person.name,
          lead: [person.title, person.specialty].filter(Boolean).join(' · '),
        }}
      >
        <Button cta={{ label: profilePage.bookLabel, to: `/book/${person.slug}` }} size="lg">
          {profilePage.bookLabel}
        </Button>
        <Button cta={{ label: profilePage.backLabel, to: ROUTES.experts }} variant="outline" size="lg">
          <ChevronLeft size={16} aria-hidden="true" /> {profilePage.backLabel}
        </Button>
      </PageHero>

      <Block className="py-10 lg:py-20">
        <div className={`${wrap} grid gap-x-8 gap-y-12 lg:grid-cols-12`}>
          <div className="lg:col-span-5">
            <Figure src={person.image} alt={`Portrait of ${person.name}`} focus={person.focus} eager ratio="aspect-square" sizes="(min-width: 1024px) 520px, 100vw" />
            <dl className="mt-6 divide-y divide-mist border-y border-mist">
              {facts.map(([value, name], i) => (
                <div key={i} className="grid grid-cols-[7rem_1fr] gap-4 py-3">
                  <dt className="soft">{name}</dt>
                  <dd className="font-semibold leading-snug">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <h2 className="text-[1.75rem] font-semibold leading-tight sm:text-4xl">{profilePage.aboutTitle} {person.name}</h2>
            <div className="soft mt-5 space-y-4 text-lg leading-relaxed">
              {[person.bio, person.bioMore].filter(Boolean).map((text) => <p key={text}>{text}</p>)}
            </div>
            <Button cta={{ label: profilePage.messageLabel, to: `/contact?to=${person.slug}#message` }} variant="outline" size="lg" className="mt-8">
              <Mail size={17} aria-hidden="true" /> {profilePage.messageLabel}
            </Button>
            <h2 className="mt-14 text-2xl font-semibold sm:text-3xl">{profilePage.expectTitle}</h2>
            <Points items={profilePage.expectPoints} className="mt-5" />
            <TextLink cta={{ label: profilePage.availabilityLabel, to: `/book/${person.slug}` }} className="mt-6" />
          </div>
        </div>
      </Block>

      <PhotoPanel
        id="expect"
        content={{ ...site.book.expect, tone: 'tint', link: { label: profilePage.bookLabel, to: `/book/${person.slug}` } }}
      />
    </div>
  )
}