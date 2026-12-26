import ScienceArt from '../components/ScienceArt.jsx'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Phone, Mail, MapPin, Clock, MessageCircle, Send } from 'lucide-react'
import DoneMark from '../components/ui/DoneMark.jsx'
import SceneArt from '../components/SceneArt.jsx'
import PageHero from '../components/PageHero.jsx'
import PhotoPanel from '../components/PhotoPanel.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import SectionReveal from '../components/SectionReveal.jsx'
import { Reveal, Stagger, StaggerItem } from '../components/home/motion.jsx'
import { Field, Input, Textarea, Select } from '../components/ui/Field.jsx'
import Button from '../components/ui/Button.jsx'
import { Link } from '../components/ui/SmartLink.jsx'
import Alert from '../components/ui/Alert.jsx'
import PrivacyNote, { recipientLabel } from '../components/PrivacyNote.jsx'
import SafetyBanner from '../components/SafetyBanner.jsx'
import SpamTrap from '../components/SpamTrap.jsx'
import { api, fieldErrorsFrom } from '../lib/api.js'
import useFirstError from '../lib/useFirstError.js'
import { newSubmissionKey, useRecipients } from '../lib/useRecipients.js'
import { Icon } from '../lib/icons.jsx'
import { useContent } from '../context/ContentContext.jsx'
import { contactHref, whatsappHref } from '../lib/site.js'
import { ENQUIRY_TOPICS } from '../../../shared/src/enquiries.js'
import PageSections, { Section } from '../components/PageSections.jsx'
import usePageMeta from '../lib/usePageMeta.js'

const MAX_SUBJECT = 150
const INITIAL = { topic: 'general', recipient: '', name: '', company: '', email: '', phone: '', subject: '', message: '', website: '' }

/** The form. A link can choose the person, topic and subject: /contact?topic=cdmo&subject=Quotation. */
function InquiryForm({ content, whatsapp, params }) {
  const [form, setForm] = useState(() => ({
    ...INITIAL,
    recipient: params.get('to') || '',
    topic: ENQUIRY_TOPICS.find((topic) => topic.code === params.get('topic'))?.code || INITIAL.topic,
    subject: (params.get('subject') || '').slice(0, MAX_SUBJECT),
  }))
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const submissionKey = useRef(newSubmissionKey())
  const doneRef = useRef(null)
  const formRef = useFirstError(fieldErrors)
  const { topics, people } = useRecipients()
  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const named = people.find((person) => person.code === form.recipient)

  useEffect(() => {
    if (success) doneRef.current?.focus()
  }, [success])

  async function submit(e) {
    e.preventDefault()
    setError('')
    setFieldErrors({})
    setSubmitting(true)
    try {
      const res = await api.post('/inquiries', { ...form, recipient: named?.code || '', submissionKey: submissionKey.current })
      setSuccess({ ...res, email: form.email })
      setForm(INITIAL)
      submissionKey.current = newSubmissionKey()
    } catch (err) {
      const fieldMap = fieldErrorsFrom(err.data || {})
      if (Object.keys(fieldMap).length) setFieldErrors(fieldMap)
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="bg-white rounded-2xl shadow-card border border-mist p-6 sm:p-10 lg:p-12 text-center">
        <DoneMark className="mb-8 mt-4" />
        <h2 ref={doneRef} tabIndex={-1} className="font-heading text-2xl font-bold text-ink mb-2 outline-none">Message received</h2>
        <p className="text-slate leading-relaxed max-w-md mx-auto">
          Your message is kept confidential. We will reply to you directly within one business day.
          {success.emailed && <> We sent a confirmation to <strong className="text-ink break-all">{success.email}</strong>.</>}
        </p>
        <p className="mt-5 text-sm text-slate">Your reference</p>
        <p className="font-heading text-xl font-bold text-primary">{success.reference}</p>
        <Button variant="outline" size="sm" className="mt-6" onClick={() => setSuccess(null)}>
          Send another message
        </Button>
      </div>
    )
  }

  return (
    <div className="bg-white relative rounded-3xl shadow-card-hover border border-mist p-6 sm:p-8 lg:p-10">
      <div className="mb-7 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-ink mb-2">{content.formTitle}</h2>
          <p className="text-slate text-sm">{content.formLead}</p>
        </div>
        <SceneArt scene="letter" className="mx-auto w-44 shrink-0 sm:mx-0 sm:w-48" />
      </div>
      <form ref={formRef} className="space-y-5" onSubmit={submit} noValidate>
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Full name" htmlFor="c-name" error={fieldErrors.name} required>
            <Input id="c-name" required invalid={!!fieldErrors.name} value={form.name} onChange={setField('name')} placeholder="Your name" autoComplete="name" />
          </Field>
          <Field label="Company / organisation" htmlFor="c-company">
            <Input id="c-company" value={form.company} onChange={setField('company')} placeholder="Optional" autoComplete="organization" />
          </Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Email address" htmlFor="c-email" error={fieldErrors.email} required>
            <Input id="c-email" type="email" required invalid={!!fieldErrors.email} value={form.email} onChange={setField('email')} placeholder="you@example.com" autoComplete="email" />
          </Field>
          <Field label="Phone number" htmlFor="c-phone">
            <Input id="c-phone" type="tel" value={form.phone} onChange={setField('phone')} placeholder="+254 7xx xxx xxx" autoComplete="tel" />
          </Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Topic" htmlFor="c-topic">
            <Select id="c-topic" value={form.topic} onChange={setField('topic')}>
              {topics.map((topic) => <option key={topic.code} value={topic.code}>{topic.label}</option>)}
            </Select>
          </Field>
          <Field label="Send to" htmlFor="c-recipient">
            <Select id="c-recipient" value={named ? form.recipient : ''} onChange={setField('recipient')} disabled={!people.length}>
              <option value="">The person for this topic</option>
              {people.map((person) => <option key={person.code} value={person.code}>{recipientLabel(person)}</option>)}
            </Select>
          </Field>
        </div>
        <PrivacyNote />
        <Field label="Subject" htmlFor="c-subject">
          <Input id="c-subject" value={form.subject} onChange={setField('subject')} placeholder="What's this about?" />
        </Field>
        <Field label="Message" htmlFor="c-msg" error={fieldErrors.message} required>
          <Textarea id="c-msg" rows={5} required invalid={!!fieldErrors.message} value={form.message} onChange={setField('message')} placeholder="How can we help you? Be specific: it helps us give you a useful first answer." />
        </Field>
        <SpamTrap value={form.website} onChange={setField('website')} />
        {error && <Alert type="error">{error}</Alert>}
        <Button type="submit" size="md" loading={submitting} disabled={submitting}>
          {content.sendLabel} <Send size={16} aria-hidden="true" />
        </Button>
        <p className="text-xs text-slate mt-3">
          {content.talkText} {whatsapp && <><a href={whatsapp} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">{content.talkWhatsapp}</a> {content.talkBook.label && content.talkOr}{' '}</>}
          <Link cta={content.talkBook} className="font-semibold text-primary hover:underline">{content.talkBook.label}</Link>
        </p>
      </form>
    </div>
  )
}

export default function Contact() {
  const [params] = useSearchParams()
  const { contact, global } = useContent().site
  const { hero, details, locations, guide, visit } = contact
  const whatsapp = whatsappHref(global.whatsapp)
  const contactInfo = [
    { icon: MapPin, title: details.visitTitle, lines: [global.address, global.poBox] },
    { icon: Phone, title: details.callTitle, lines: [global.phone], href: contactHref(global.phone) },
    { icon: Mail, title: details.emailTitle, lines: [global.email], href: contactHref(global.email, 'mailto') },
    { icon: Clock, title: details.hoursTitle, lines: [global.hours] },
  ]

  usePageMeta(contact.seo)

  return (
    <PageSections page="contact">
      <Section id="hero"><PageHero scene="talk" content={hero} /></Section>

      <Section id="details" fixed>
      <section className="relative isolate overflow-clip py-16 lg:py-20">
        <ScienceArt kind="carbon" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {contactInfo.map((info, i) => (
                <SectionReveal key={i} delay={i * 80}>
                  <div className="lift lift-line card card-hover p-6 flex items-start gap-4">
                    <div className="icon-tile w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
                      <info.icon size={20} className="text-primary" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-heading font-bold text-ink mb-1">{info.title}</h3>
                      {info.lines.filter(Boolean).map((line, idx) =>
                        info.href && idx === 0 ? (
                          <a key={line} href={info.href} className="tap block text-slate text-sm hover:text-primary transition-colors">
                            {line}
                          </a>
                        ) : (
                          <p key={line} className="text-slate text-sm">{line}</p>
                        )
                      )}
                    </div>
                  </div>
                </SectionReveal>
              ))}
              {whatsapp && <SectionReveal delay={400}>
                <div className="rounded-2xl border border-primary/10 bg-white p-6 shadow-card">
                  <div className="flex items-center gap-3 mb-3">
                    <MessageCircle size={20} className="text-primary-strong" aria-hidden="true" />
                    <h3 className="font-heading font-bold text-ink">{details.supportTitle}</h3>
                  </div>
                  <p className="text-sm text-slate mb-4">{details.supportBody}</p>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-md"
                  >
                    <MessageCircle size={16} aria-hidden="true" /> {details.whatsappLabel}
                  </a>
                </div>
              </SectionReveal>}
            </div>

            <div id="message" className="lg:col-span-3 scroll-mt-32">
              <SectionReveal delay={150}>
                <InquiryForm key={params.toString()} params={params} content={details} whatsapp={whatsapp} />
              </SectionReveal>
            </div>
          </div>
        </div>
      </section>

      </Section>

      <Section id="safety"><SafetyBanner /></Section>

      <Section id="locations">
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="rounded-3xl bg-cream p-10 lg:p-12">
              <h2 className="font-heading text-2xl lg:text-3xl font-bold text-ink mb-6">{locations.title}</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {locations.items.map((loc, i) => (
                  <div key={i} className="rounded-2xl bg-white p-6 border border-mist">
                    <Icon name={loc.icon} size={20} className="text-primary mb-3" aria-hidden="true" />
                    <h3 className="font-heading font-semibold text-ink mb-1">{loc.title}</h3>
                    <p className="text-sm text-slate leading-relaxed">{loc.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </SectionReveal>
        </div>
      </section>

      </Section>

      <Section id="guide">
      <section className="relative isolate overflow-clip bg-ice py-16 lg:py-24" aria-labelledby="guide-title">
        <ScienceArt kind="tablets" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal><SectionHeading id="guide-title" eyebrow={guide.eyebrow} title={guide.title} /></Reveal>
          <Stagger from="flip" as="ul" className="mt-10 grid gap-6 md:grid-cols-3">
            {guide.items.map((item, i) => (
              <StaggerItem as="li" key={i} className="line-draw overflow-hidden rounded-2xl bg-white p-6 shadow-card sm:p-7">
                <Icon name={item.icon} size={26} className="text-primary" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-slate">{item.desc}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      </Section>

      <Section id="visit">
      <PhotoPanel id="visit" art="glass" content={visit}>
        <p className="mt-5 rounded-2xl bg-white/10 px-4 py-3 leading-relaxed inset-ring inset-ring-white/20">{global.address}</p>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${global.brand}, ${global.address}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-md mt-6 btn-on-deep"
        >
          <MapPin size={16} aria-hidden="true" /> {visit.mapLabel}
        </a>
      </PhotoPanel>
      </Section>
    </PageSections>
  )
}