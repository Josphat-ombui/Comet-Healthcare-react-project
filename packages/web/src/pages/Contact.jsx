import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, MessageCircle } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import PhotoPanel from '../components/PhotoPanel.jsx'
import { Field, Input, Textarea, Select } from '../components/ui/Field.jsx'
import Button from '../components/ui/Button.jsx'
import { Block, Columns, Head, Rows, wrap } from '../components/ui/Layout.jsx'
import { Link } from '../components/ui/SmartLink.jsx'
import Alert from '../components/ui/Alert.jsx'
import PrivacyNote, { recipientLabel } from '../components/PrivacyNote.jsx'
import SafetyBanner from '../components/SafetyBanner.jsx'
import SpamTrap from '../components/SpamTrap.jsx'
import { api, fieldErrorsFrom } from '../lib/api.js'
import { newSubmissionKey, offeredTopic, useRecipients } from '../lib/useRecipients.js'
import { useContent } from '../context/ContentContext.jsx'
import { contactHref, whatsappHref } from '../lib/site.js'
import { usePreviewField } from '../lib/preview.js'
import PageSections, { Section } from '../components/PageSections.jsx'
import usePageMeta from '../lib/usePageMeta.js'

const MAX_SUBJECT = 150
const INITIAL = { topic: 'general', recipient: '', name: '', company: '', email: '', phone: '', subject: '', message: '', website: '' }

/** The form. A link can choose the person, topic and subject: /contact?topic=cdmo&subject=Quotation. */
function InquiryForm({ content, whatsapp, params }) {
  const [form, setForm] = useState(() => ({
    ...INITIAL,
    recipient: params.get('to') || '',
    topic: offeredTopic(content.topics, params.get('topic')),
    subject: (params.get('subject') || '').slice(0, MAX_SUBJECT),
  }))
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const submissionKey = useRef(newSubmissionKey())
  const doneRef = useRef(null)
  const { topics, people } = useRecipients()
  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const { fields } = content
  const sample = usePreviewField('contact.details.done') && { reference: 'ENQ-EXAMPLE', email: 'visitor@example.com', emailed: true }
  const sent = success || sample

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

  if (sent) {
    const { done } = content
    return (
      <div className="border-t-4 border-success bg-success-light p-6 text-center sm:p-10 lg:p-12">
        <CheckCircle2 size={44} className="mx-auto mb-5 animate-toast-in text-success" aria-hidden="true" />
        <h2 ref={doneRef} tabIndex={-1} className="font-heading text-2xl font-bold text-ink mb-2 outline-none">{done.title}</h2>
        <p className="text-slate leading-relaxed max-w-md mx-auto">
          {done.body}
          {sent.emailed && done.emailed && <> {done.emailed} <strong className="wrap-anywhere text-ink">{sent.email}</strong>.</>}
        </p>
        <p className="mt-5 text-sm text-slate">{done.reference}</p>
        <p className="font-heading text-xl font-bold text-primary">{sent.reference}</p>
        <Button variant="outline" size="sm" className="mt-6" onClick={() => setSuccess(null)}>
          {done.again}
        </Button>
      </div>
    )
  }

  return (
    <div className="relative">
      <h2 className="text-[1.75rem] font-semibold leading-tight sm:text-4xl">{content.formTitle}</h2>
      <p className="soft mb-8 mt-3 max-w-xl text-lg leading-relaxed">{content.formLead}</p>
      <form className="space-y-5" onSubmit={submit} noValidate>
        {error && <Alert type="error">{error}</Alert>}
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label={fields.name.label} htmlFor="c-name" error={fieldErrors.name} required>
            <Input id="c-name" required invalid={!!fieldErrors.name} value={form.name} onChange={setField('name')} placeholder={fields.name.placeholder} autoComplete="name" />
          </Field>
          <Field label={fields.company.label} htmlFor="c-company">
            <Input id="c-company" value={form.company} onChange={setField('company')} placeholder={fields.company.placeholder} autoComplete="organization" />
          </Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label={fields.email.label} htmlFor="c-email" error={fieldErrors.email} required>
            <Input id="c-email" type="email" required invalid={!!fieldErrors.email} value={form.email} onChange={setField('email')} placeholder={fields.email.placeholder} autoComplete="email" />
          </Field>
          <Field label={fields.phone.label} htmlFor="c-phone">
            <Input id="c-phone" type="tel" value={form.phone} onChange={setField('phone')} placeholder={fields.phone.placeholder} autoComplete="tel" />
          </Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label={fields.topic.label} htmlFor="c-topic">
            <Select id="c-topic" value={form.topic} onChange={setField('topic')}>
              {topics.map((topic) => <option key={topic.code} value={topic.code}>{topic.label}</option>)}
            </Select>
          </Field>
          <Field label={fields.recipient.label} htmlFor="c-recipient">
            <Select id="c-recipient" value={named ? form.recipient : ''} onChange={setField('recipient')} disabled={!people.length}>
              <option value="">{fields.recipient.placeholder}</option>
              {people.map((person) => <option key={person.code} value={person.code}>{recipientLabel(person)}</option>)}
            </Select>
          </Field>
        </div>
        <PrivacyNote />
        <Field label={fields.subject.label} htmlFor="c-subject">
          <Input id="c-subject" value={form.subject} onChange={setField('subject')} placeholder={fields.subject.placeholder} />
        </Field>
        <Field label={fields.message.label} htmlFor="c-msg" error={fieldErrors.message} required>
          <Textarea id="c-msg" rows={5} required invalid={!!fieldErrors.message} value={form.message} onChange={setField('message')} placeholder={fields.message.placeholder} />
        </Field>
        <SpamTrap value={form.website} onChange={setField('website')} />
        <Button type="submit" size="lg" loading={submitting} disabled={submitting} className="w-full sm:w-auto">
          {content.sendLabel}
        </Button>
        <p className="soft">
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
    { title: details.visitTitle, lines: [global.address, global.poBox] },
    { title: details.callTitle, lines: [global.phone], href: contactHref(global.phone) },
    { title: details.emailTitle, lines: [global.email], href: contactHref(global.email, 'mailto') },
    { title: details.hoursTitle, lines: [global.hours] },
  ]

  usePageMeta(contact.seo)

  return (
    <PageSections page="contact">
      <Section id="hero"><PageHero content={hero} /></Section>

      <Section id="details" fixed>
        <Block>
          <div className={`${wrap} grid gap-x-8 gap-y-14 lg:grid-cols-12`}>
            <div className="order-2 lg:order-1 lg:col-span-4">
              <dl className="divide-y divide-mist border-y border-mist">
                {contactInfo.map((info, i) => (
                  <div key={i} className="py-5">
                    <dt className="soft text-[0.9375rem]">{info.title}</dt>
                    <dd className="mt-1 text-lg leading-snug">
                      {info.lines.filter(Boolean).map((line, idx) => (info.href && idx === 0
                        ? <a key={line} href={info.href} className="tap wrap-anywhere font-semibold hover:text-primary hover:underline">{line}</a>
                        : <p key={line}>{line}</p>))}
                    </dd>
                  </div>
                ))}
              </dl>
              {whatsapp && (
                <div className="mt-8">
                  <h3 className="text-lg font-semibold">{details.supportTitle}</h3>
                  <p className="soft mt-1 leading-relaxed">{details.supportBody}</p>
                  <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-md btn-outline mt-4">
                    <MessageCircle size={17} aria-hidden="true" /> {details.whatsappLabel}
                  </a>
                </div>
              )}
            </div>
            <div id="message" className="order-1 scroll-mt-32 lg:order-2 lg:col-span-7 lg:col-start-6">
              <InquiryForm key={params.toString()} params={params} content={details} whatsapp={whatsapp} />
            </div>
          </div>
        </Block>
      </Section>

      <Section id="safety"><SafetyBanner /></Section>

      <Section id="locations">
        <Block labelledBy="locations-title" tone={locations.tone} className="pb-16 pt-6 lg:pb-28">
          <div className={wrap}>
            <h2 id="locations-title" className="text-2xl font-semibold sm:text-3xl">{locations.title}</h2>
            <Columns items={locations.items} className="mt-6 md:grid-cols-3" />
          </div>
        </Block>
      </Section>

      <Section id="guide">
        <Block labelledBy="guide-title" tone={guide.tone}>
          <div className={wrap}>
            <Head id="guide-title" eyebrow={guide.eyebrow} title={guide.title} art={guide.art} />
            <Rows items={guide.items} className="mt-10 lg:mt-14" />
          </div>
        </Block>
      </Section>

      <Section id="visit">
      <PhotoPanel id="visit" content={visit}>
        <p className="mt-5 text-lg font-semibold leading-snug">{global.address}</p>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${global.brand}, ${global.address}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-lg btn-primary mt-6"
        >
          {visit.mapLabel}
        </a>
      </PhotoPanel>
      </Section>
    </PageSections>
  )
}