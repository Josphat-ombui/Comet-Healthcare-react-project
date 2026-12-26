import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  CalendarCheck2, CalendarDays, CheckCircle2, ChevronLeft,
  ChevronRight, Clock, MapPin, Search, Star, UserCircle2,
  Plus,
} from 'lucide-react'
import { Link } from '../components/ui/SmartLink.jsx'
import { api, fieldErrorsFrom } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { useContent } from '../context/ContentContext.jsx'
import PageHero from '../components/PageHero.jsx'
import Button from '../components/ui/Button.jsx'
import { Field, Input, Select, Textarea } from '../components/ui/Field.jsx'
import Alert from '../components/ui/Alert.jsx'
import PrivacyNote from '../components/PrivacyNote.jsx'
import { Reveal } from '../components/home/motion.jsx'
import ScienceArt from '../components/art/ScienceArt.jsx'
import SplitStory from '../components/SplitStory.jsx'
import { Block, ColumnHead, Columns, Head, Points, Rows, wrap } from '../components/ui/Layout.jsx'
import { addDays, localIsoDay } from '../lib/dates.js'
import { usePreviewField } from '../lib/preview.js'
import usePageMeta from '../lib/usePageMeta.js'
import { ROUTES } from '../lib/navigation.js'
import { findExpertProfile, withProfile } from '../lib/experts.js'
import { useExperts } from '../lib/useExperts.js'
import { thumbnail } from '../lib/media.js'
import Breadcrumb from '../components/Breadcrumb.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import Photo from '../components/ui/Photo.jsx'

const WINDOW_DAYS = 14
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const STEPS = { expert: 1, time: 2, details: 3, done: 4 }

// Parts of the booking form that a visitor only reaches later, and the step they are on.
const SAMPLE_STEPS = {
  'book.wizard.done': STEPS.done,
  'book.wizard.fields': STEPS.details,
  'book.wizard.types': STEPS.details,
  'book.wizard.signedIn': STEPS.details,
  'book.wizard.backLabel': STEPS.details,
  'book.wizard.confirmLabel': STEPS.details,
  'book.wizard.times': STEPS.time,
}

function fmtDay(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return { weekday: WEEKDAYS[date.getDay()], day: d, month: date.toLocaleString('en', { month: 'short' }) }
}

export default function Book() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { push } = useToast()
  const { site } = useContent()
  const content = site.book
  const { hero, wizard, trust, faq } = content
  const { fields, times, done } = wizard
  usePageMeta(content.seo)

  // ---- data ----
  const { experts: visibleExperts, offline } = useExperts()
  const [provider, setProvider] = useState(null)
  const [daySlots, setDaySlots] = useState({})
  const [dates] = useState(() => Array.from({ length: WINDOW_DAYS }, (_, i) => addDays(localIsoDay(), i)))

  // ---- flow state ----
  const [reached, setStep] = useState(slug ? STEPS.time : STEPS.expert)
  // The website editor shows the step whose words are being changed.
  const sample = SAMPLE_STEPS[usePreviewField(...Object.keys(SAMPLE_STEPS))]
  const step = sample || reached
  const [chosenDate, setSelectedDate] = useState(null)
  const [chosenSlot, setSelectedSlot] = useState(null)
  const selectedDate = chosenDate || (sample ? dates[1] : null)
  const selectedSlot = chosenSlot || (sample > STEPS.time ? { start: '10:00', end: '10:30' } : null)
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [bookingRef, setBookingRef] = useState(null)
  const [confirmationEmailed, setConfirmationEmailed] = useState(false)
  const [slotsVersion, setSlotsVersion] = useState(0)
  const [query, setQuery] = useState('')

  const [form, setForm] = useState({
    patientName: '',
    patientEmail: '',
    patientPhone: '',
    company: '',
    type: wizard.types[0] || '',
    notes: '',
  })
  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const activeProvider = useMemo(() => withProfile(provider || (sample ? visibleExperts[0] : null), site), [provider, sample, visibleExperts, site])
  const filteredExperts = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return visibleExperts
    return visibleExperts.filter((expert) =>
      `${expert.name} ${expert.title} ${expert.specialty}`.toLowerCase().includes(term)
    )
  }, [visibleExperts, query])

  const selectProvider = useCallback(
    (selected) => {
      setProvider(selected)
      setStep(STEPS.time)
      setSelectedDate(null)
      setSelectedSlot(null)
      setDaySlots({})
      if (slug !== selected.slug) navigate(`/book/${selected.slug}#people`, { replace: true })
    },
    [slug, navigate]
  )

  // Load provider when a slug is present (deep link).
  useEffect(() => {
    if (!slug) {
      setProvider(null)
      setStep(STEPS.expert)
      return
    }
    let active = true
    setProvider(null)
    api
      .get(`/providers/${slug}`)
      .then((res) => {
        if (!active) return
        setProvider(res.provider)
        setStep(STEPS.time)
        if (user) {
          setForm((f) => ({
            ...f,
            patientName: user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : f.patientName,
            patientEmail: user.email || f.patientEmail,
            patientPhone: user.phone || f.patientPhone,
            company: user.company || f.company,
          }))
        }
      })
      .catch(() => {
        if (!active) return
        const profile = findExpertProfile(slug, site)
        if (profile) {
          setProvider({ ...profile, id: slug, active: true })
          setStep(STEPS.time)
          setServerError('Live availability is temporarily unavailable for this person.')
        } else {
          setStep(STEPS.expert)
          setServerError('We could not find that person — please pick one below.')
        }
      })
    return () => { active = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])

  // Fetch availability for every day in the window once an expert is chosen.
  useEffect(() => {
    if (!provider) return undefined
    let active = true
    setDaySlots({})
    setSelectedDate(null)
    setSelectedSlot(null)
    Promise.all(
      dates.map(async (date) => {
        const res = await api.get(`/providers/${provider.slug}/slots?date=${date}`)
        return [date, res.slots || []]
      })
    )
      .then((entries) => {
        if (!active) return
        const map = Object.fromEntries(entries)
        setDaySlots(map)
        const first = dates.find((d) => (map[d] || []).some((s) => s.available))
        if (first) setSelectedDate(first)
      })
      .catch(() => setServerError('We could not load availability. Please try again.'))
    return () => { active = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider, slotsVersion])

  // Keep the consultation type valid if the CMS list changes.
  useEffect(() => {
    if (wizard.types.length && !wizard.types.includes(form.type)) {
      setForm((f) => ({ ...f, type: wizard.types[0] }))
    }
  }, [wizard.types, form.type])

  const availableSlots = useMemo(() => {
    if (!selectedDate) return []
    return (daySlots[selectedDate] || []).filter((s) => s.available)
  }, [daySlots, selectedDate])

  const busyCounts = useMemo(() => {
    const counts = {}
    for (const [date, slots] of Object.entries(daySlots)) {
      counts[date] = slots.filter((s) => s.available).length
    }
    return counts
  }, [daySlots])

  const goBack = () => {
    if (step === STEPS.details) {
      setStep(STEPS.time)
    } else if (step === STEPS.time) {
      setStep(STEPS.expert)
      navigate('/book#people')
    }
  }

  function selectTopic(topic) {
    const specialist = visibleExperts.find((item) => item.slug === topic.specialist)
    setForm((f) => ({ ...f, type: `${topic.title} consultation` }))
    if (specialist) {
      selectProvider(specialist)
      document.getElementById('people')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  async function submitBooking(e) {
    e.preventDefault()
    setServerError('')
    setFieldErrors({})
    setSubmitting(true)
    try {
      const { appointment, emailed } = await api.post('/appointments', {
        providerSlug: activeProvider.slug,
        date: selectedDate,
        startTime: selectedSlot.start,
        type: form.type,
        patientName: form.patientName,
        patientEmail: form.patientEmail,
        patientPhone: form.patientPhone,
        company: form.company,
        notes: form.notes,
      })
      push(`${done.title} — ${appointment.code}`, 'success')
      setBookingRef(appointment.code)
      setConfirmationEmailed(Boolean(emailed))
      setStep(STEPS.done)
      setForm((f) => ({ ...f, notes: '' }))
    } catch (err) {
      if (err.status === 409) setSlotsVersion((v) => v + 1)
      setFieldErrors(fieldErrorsFrom(err.data || {}))
      setServerError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // ---------------------------------------------------------------- rendering
  if (step === STEPS.done) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-cream py-24">
        <div className="mx-auto w-full max-w-lg px-4 text-center">
          <CalendarCheck2 size={48} className="mx-auto mb-6 animate-toast-in text-success" aria-hidden="true" />
          <h1 className="mb-3 font-heading text-3xl font-bold text-ink">{done.title}</h1>
          <p className="leading-relaxed text-slate mb-2">
            {(confirmationEmailed || sample) && done.emailed && (
              <>{done.emailed} <strong className="text-ink">{form.patientEmail || 'visitor@example.com'}</strong>. </>
            )}
            {done.reference} <strong className="text-primary">{bookingRef ?? 'CMT-…'}</strong>
          </p>
          <div className="card mt-6 space-y-1.5 p-5 text-left text-sm">
            <div className="flex justify-between"><span className="text-slate">{done.with}</span><span className="font-semibold text-ink">{activeProvider?.name}</span></div>
            <div className="flex justify-between"><span className="text-slate">{done.date}</span><span className="font-semibold text-ink">{selectedDate}</span></div>
            <div className="flex justify-between"><span className="text-slate">{done.time}</span><span className="font-semibold text-ink">{selectedSlot?.start} – {selectedSlot?.end}</span></div>
            <div className="flex justify-between"><span className="text-slate">{done.type}</span><span className="font-semibold text-ink">{form.type}</span></div>
          </div>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            {user && <Button to="/portal">{done.portal}</Button>}
            <Button to={ROUTES.experts} variant="outline">{done.again}</Button>
          </div>
        </div>
      </section>
    )
  }

  const dateStrip = (
    <div className="-mx-2 flex gap-2 overflow-x-auto px-2 pb-2" role="list" aria-label="Pick a date">
      {dates.map((date) => {
        const avail = busyCounts[date]
        const label = fmtDay(date)
        const disabled = !avail
        const selected = date === selectedDate
        return (
          <button
            key={date}
            type="button"
            role="listitem"
            disabled={disabled}
            aria-pressed={selected}
            aria-label={`${label.weekday}, ${label.month} ${label.day}${disabled ? ' (no availability)' : ` (${avail} slots)`}`}
            onClick={() => {
              setSelectedDate(date)
              setSelectedSlot(null)
            }}
            className={`flex w-16 shrink-0 flex-col items-center justify-center border py-2.5 transition-colors ${
              disabled
                ? 'cursor-not-allowed border-mist/60 bg-cream/70 text-slate/40'
                : selected
                  ? 'border-primary bg-primary text-white '
                  : 'cursor-pointer border-mist bg-white text-ink hover:border-primary hover:bg-primary-50'
            }`}
          >
            <span className="text-xs">{label.weekday}</span>
            <span className="font-heading text-lg font-bold leading-tight">{label.day}</span>
            <span className="text-xs">{label.month}</span>
            {avail !== undefined && (
              <span className={`text-xs font-semibold ${disabled ? 'text-slate/40' : selected ? 'text-white/80' : 'text-primary'}`}>
                {avail} {avail === 1 ? times.slot : times.slots}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )

  return (
    <PageSections page="book">
      <Section id="hero">
        <PageHero content={hero} breadcrumb={<Breadcrumb current={hero.title} />}>
          <Button cta={hero.primary} size="lg">{hero.primary.label}</Button>
          <Button cta={hero.secondary} variant="outline" size="lg">{hero.secondary.label}</Button>
        </PageHero>
      </Section>

      <Section id="assurances">
        <section className="bg-white pt-10 lg:pt-14" aria-label="Booking assurances">
          <dl className={`${wrap} grid grid-cols-1 gap-x-8 gap-y-6 min-[18rem]:grid-cols-2 lg:grid-cols-4`}>
            {content.assurances.items.map((item, i) => (
              <div key={i} className="flex flex-col border-t border-ink/20 pt-3">
                <dt className="soft order-2 mt-1 text-[0.9375rem] leading-snug">{item.label}</dt>
                <dd className="order-1 font-heading text-2xl font-semibold sm:text-3xl">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </Section>

      <Section id="topics">
        <Block id="topics" labelledBy="book-topics-title" tone={content.topics.tone} data-steps="">
          <div className={wrap}>
            <Head id="book-topics-title" eyebrow={content.topics.eyebrow} title={content.topics.title} lead={content.topics.lead} art={content.topics.art} />
            <ul className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
              {content.topics.items.map((topic, i) => (
                <li key={`${topic.title}-${i}`}>
                  <button type="button" onClick={() => selectTopic(topic)} className="group block w-full cursor-pointer text-left" aria-label={`Book a consultation about ${topic.title}`}>
                    <Reveal from="photo" className="aspect-[2/1] overflow-hidden bg-ice-dark sm:aspect-[3/2]">
                      <Photo src={topic.image} sizes="(min-width: 1024px) 400px, 100vw" className="h-full w-full object-cover" />
                    </Reveal>
                    <h3 className="mt-4 text-xl font-semibold group-hover:text-primary">{topic.title}</h3>
                    <p className="soft mt-1.5 leading-relaxed">{topic.desc}</p>
                    <span className="mt-3 inline-block font-semibold underline decoration-primary decoration-2 underline-offset-4">{content.topics.linkLabel}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Block>
      </Section>

      <Section id="wizard" fixed>
      <section id="people" data-steps="" className="scroll-mt-24 bg-ice py-16 lg:py-28" aria-labelledby="book-wizard-title">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-8 max-w-2xl">
            <ColumnHead id="book-wizard-title" eyebrow={wizard.eyebrow} title={wizard.title} />
            <p className="soft mt-4 text-lg leading-relaxed">{wizard.lead}</p>
          </Reveal>

          <nav className="mb-8 flex flex-wrap items-center gap-2" aria-label="Booking progress">
            {[
              { n: STEPS.expert, label: wizard.steps.who },
              { n: STEPS.time, label: wizard.steps.time },
              { n: STEPS.details, label: wizard.steps.details },
            ].map((item, i) => (
              <span key={item.n} className="flex items-center gap-2">
                {i > 0 && <ChevronRight size={14} className="text-mist" aria-hidden="true" />}
                <span className={`inline-flex items-center gap-2.5 px-4 py-2 ${
                  step >= item.n ? 'bg-primary text-white' : 'border border-mist bg-white text-slate'
                }`}>
                  <span className="font-semibold tabular-nums">
                    {item.n}
                  </span>
                  {/* On a narrow phone only the current step is written out. */}
                  <span className={step === item.n ? '' : 'max-[26rem]:sr-only'}>{item.label}</span>
                </span>
              </span>
            ))}
          </nav>

          {(serverError || offline) && (
            <div className="mb-6">
              <Alert type="error">{serverError || wizard.search.offline}</Alert>
            </div>
          )}

          {/* STEP 1 — choose expert */}
          {step === STEPS.expert && (
            <div className="card p-4 min-[24rem]:p-6 sm:p-8">
              <h3 className="font-heading text-xl font-bold text-ink mb-1.5">{wizard.chooseTitle}</h3>
              <p className="mb-6 text-sm text-slate">{wizard.chooseLead}</p>

              <div className="relative mb-6">
                <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={wizard.search.placeholder}
                  aria-label="Search people"
                  className="input !pl-10"
                />
              </div>

              {filteredExperts.length === 0 ? (
                <p className="border border-mist bg-cream/60 p-5 text-sm text-slate">
                  {wizard.search.none}
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {filteredExperts.map((expert) => {
                    const active = activeProvider?.slug === expert.slug
                    return (
                      <button
                        key={expert.slug}
                        type="button"
                        onClick={() => selectProvider(expert)}
                        aria-pressed={active}
                        className={`flex items-center gap-3 border p-3 text-left sm:p-4 transition-colors ${
                          active
                            ? 'border-primary bg-primary-50 ring-2 ring-primary/20'
                            : 'cursor-pointer border-mist bg-white hover:border-primary hover:shadow-card'
                        }`}
                      >
                        <img src={thumbnail(expert.image)} alt={`Portrait of ${expert.name}`} className="h-14 w-14 shrink-0 object-cover" loading="lazy" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold leading-snug text-ink">{expert.name}</span>
                          <span className="block text-xs leading-snug text-slate">{expert.title}</span>
                          <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate">
                            {expert.rating && (
                              <span className="inline-flex items-center gap-1">
                                <Star size={11} className="fill-secondary text-secondary" aria-hidden="true" />
                                {expert.rating}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={11} className="text-primary" aria-hidden="true" />{expert.location}
                            </span>
                          </span>
                        </span>
                        <CheckCircle2 size={18} className={active ? 'text-primary' : 'text-mist'} aria-hidden="true" />
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP 2 — pick date & time */}
          {step === STEPS.time && activeProvider && (
            <div className="space-y-6">
              <div className="card p-4 min-[24rem]:p-6 sm:p-8">
                <div className="mb-6 flex items-start gap-4">
                  <img src={thumbnail(activeProvider.image)} alt={`Portrait of ${activeProvider.name}`} className="h-16 w-16 object-cover" loading="lazy" />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-heading text-xl font-bold text-ink">{activeProvider.name}</h3>
                    <p className="text-sm text-slate">{activeProvider.title}</p>
                    <p className="mt-1 text-xs font-semibold text-primary">{activeProvider.specialty}</p>
                  </div>
                  <button type="button" onClick={goBack} className="tap shrink-0 text-sm font-semibold text-primary hover:text-primary-light">
                    {times.change}
                  </button>
                </div>

                <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
                  <CalendarDays size={16} className="text-primary" aria-hidden="true" /> {times.pick}
                </p>
                {dateStrip}
                <p className="mt-3 text-xs text-slate">{times.zone}</p>
              </div>

              {selectedDate && (
                <div className="card p-4 min-[24rem]:p-6 sm:p-8">
                  <div className="mb-4 flex items-center justify-between gap-4">
                    <h3 className="font-heading text-lg font-semibold text-ink">
                      {times.heading} {fmtDay(selectedDate).weekday}, {fmtDay(selectedDate).month} {selectedDate.slice(8)}
                    </h3>
                    <span className="text-xs text-slate" role="status">{availableSlots.length} {times.available}</span>
                  </div>
                  {availableSlots.length === 0 ? (
                    <p className="text-sm text-slate">{times.none}</p>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 max-[18rem]:grid-cols-2 sm:grid-cols-4 lg:grid-cols-5">
                      {availableSlots.map((slot) => {
                        const active = selectedSlot?.start === slot.start
                        return (
                          <button
                            key={slot.start}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setSelectedSlot(active ? null : slot)}
                            className={`slot-btn ${active ? 'slot-sel' : 'slot-avail'}`}
                          >
                            {slot.start}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-between">
                <Button variant="ghost" onClick={goBack}><ChevronLeft size={15} aria-hidden="true" /> {times.back}</Button>
                <Button disabled={!selectedSlot} onClick={() => setStep(STEPS.details)}>
                  {times.next} <ChevronRight size={15} aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3 — details */}
          {step === STEPS.details && activeProvider && selectedSlot && (
            <form onSubmit={submitBooking} className="card space-y-5 p-4 min-[24rem]:p-6 sm:p-8" noValidate>
              <Alert type="info">
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                  <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} aria-hidden="true" /><strong>{selectedDate}</strong></span>
                  <span className="inline-flex items-center gap-1.5"><Clock size={15} aria-hidden="true" /><strong>{selectedSlot.start} – {selectedSlot.end} (EAT)</strong></span>
                  <span className="inline-flex items-center gap-1.5"><UserCircle2 size={15} aria-hidden="true" /><strong>{activeProvider.name}</strong></span>
                </div>
              </Alert>

              {user && (
                <p className="flex items-center gap-1.5 text-xs text-slate">
                  <CheckCircle2 size={13} className="text-success" aria-hidden="true" />
                  {user.email} — {wizard.signedIn}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={fields.name.label} htmlFor="bk-name" error={fieldErrors.patientName} required>
                  <Input id="bk-name" required invalid={!!fieldErrors.patientName} value={form.patientName} onChange={setField('patientName')} placeholder={fields.name.placeholder} autoComplete="name" />
                </Field>
                <Field label={fields.email.label} htmlFor="bk-email" error={fieldErrors.patientEmail} required>
                  <Input id="bk-email" type="email" required invalid={!!fieldErrors.patientEmail} value={form.patientEmail} onChange={setField('patientEmail')} placeholder={fields.email.placeholder} autoComplete="email" />
                </Field>
                <Field label={fields.phone.label} htmlFor="bk-phone" hint={fields.phone.hint}>
                  <Input id="bk-phone" type="tel" value={form.patientPhone} onChange={setField('patientPhone')} placeholder={fields.phone.placeholder} autoComplete="tel" />
                </Field>
                <Field label={fields.company.label} htmlFor="bk-company">
                  <Input id="bk-company" value={form.company} onChange={setField('company')} placeholder={fields.company.placeholder} />
                </Field>
              </div>

              <Field label={fields.type.label} htmlFor="bk-type">
                <Select id="bk-type" value={form.type} onChange={setField('type')}>
                  {wizard.types.map((type) => <option key={type} value={type}>{type}</option>)}
                </Select>
              </Field>

              <Field label={fields.notes.label} htmlFor="bk-notes">
                <Textarea id="bk-notes" rows={4} value={form.notes} onChange={setField('notes')} placeholder={fields.notes.placeholder} />
              </Field>

              <PrivacyNote />

              {serverError && <Alert type="error">{serverError}</Alert>}

              <div className="flex flex-col-reverse justify-between gap-3 pt-2 sm:flex-row">
                <Button type="button" variant="ghost" onClick={goBack} disabled={submitting}>
                  <ChevronLeft size={15} aria-hidden="true" /> {wizard.backLabel}
                </Button>
                <Button type="submit" size="lg" loading={submitting}>
                  {wizard.confirmLabel} <CalendarCheck2 size={17} aria-hidden="true" />
                </Button>
              </div>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-slate">
            {wizard.helpText} <Link cta={wizard.helpLink} className="font-semibold text-primary hover:underline">{wizard.helpLink.label}</Link>
          </p>
        </div>
      </section>

      </Section>

      <Section id="process">
        <Block id="how-it-works" labelledBy="book-process-title" tone={content.process.tone}>
          <div className={wrap}>
            <Head id="book-process-title" {...content.process} />
            <Columns numbered items={content.process.items} className="mt-10 md:grid-cols-3 lg:mt-14" />
          </div>
        </Block>
      </Section>

      <Section id="trust">
        <SplitStory id="book-trust" titleId="book-trust-title" content={{ ...trust, lead: '', paragraphs: [trust.lead] }} reverse>
          <Rows narrow items={trust.points} className="mt-8" />
        </SplitStory>
      </Section>

      <Section id="faq">
        <Block labelledBy="book-faq-title" tone={faq.tone}>
          <div className={`${wrap} grid gap-x-8 gap-y-16 lg:grid-cols-12`}>
            <Reveal className="lg:col-span-5">
              <ColumnHead id="book-expect-title" eyebrow={faq.expectEyebrow} title={faq.expectTitle} />
              <Points items={faq.expectPoints} className="mt-8" />
              <Button cta={faq.button} size="lg" className="mt-8">{faq.button.label}</Button>
              <ScienceArt kind={faq.art} className="mt-12 w-40 sm:w-48" />
            </Reveal>
            <div className="lg:col-span-6 lg:col-start-7">
              <ColumnHead id="book-faq-title" eyebrow={faq.eyebrow} title={faq.title} />
              <div className="mt-8 divide-y divide-mist border-y border-mist">
                {faq.items.map((item, i) => (
                  <details key={i} className="answer group">
                    <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-semibold leading-snug hover:text-primary [&::-webkit-details-marker]:hidden">
                      {item.question}
                      <Plus size={22} aria-hidden="true" className="shrink-0 text-primary transition-transform duration-300 group-open:rotate-45" />
                    </summary>
                    <p className="soft max-w-xl pb-6 leading-relaxed">{item.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </Block>
      </Section>

      <Section id="cta">
        <Block labelledBy="book-cta-title" own="brand" tone={content.cta.tone} className="py-14 lg:py-20">
          <Reveal className={`${wrap} flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end`}>
            <div>
              <ScienceArt kind={content.cta.art} className="mb-8 w-56 sm:w-72" />
              <h2 id="book-cta-title" className="text-[1.75rem] font-semibold leading-tight sm:text-4xl">{content.cta.title}</h2>
              <p className="soft mt-3 max-w-2xl text-lg leading-relaxed">{content.cta.body}</p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Button cta={content.cta.primary} variant="onDeep" size="lg">{content.cta.primary.label}</Button>
              <Button cta={content.cta.secondary} variant="outlineLight" size="lg">{content.cta.secondary.label}</Button>
            </div>
          </Reveal>
        </Block>
      </Section>
    </PageSections>
  )
}
