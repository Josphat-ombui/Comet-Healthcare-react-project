import { useEffect, useRef, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import ProductRange from '../components/ProductRange.jsx'
import ProductSlider from '../components/ProductSlider.jsx'
import CTASection from '../components/CTASection.jsx'
import ScienceArt from '../components/art/ScienceArt.jsx'
import Button from '../components/ui/Button.jsx'
import { Block, ColumnHead, Head, Rows, wrap } from '../components/ui/Layout.jsx'
import { Field, Input, Textarea } from '../components/ui/Field.jsx'
import Alert from '../components/ui/Alert.jsx'
import PrivacyNote, { recipientLabel } from '../components/PrivacyNote.jsx'
import SafetyBanner from '../components/SafetyBanner.jsx'
import SpamTrap from '../components/SpamTrap.jsx'
import { api, fieldErrorsFrom } from '../lib/api.js'
import { newSubmissionKey } from '../lib/useRecipients.js'
import PageSections, { Section } from '../components/PageSections.jsx'
import usePageMeta from '../lib/usePageMeta.js'
import { usePreviewField } from '../lib/preview.js'
import { useContent } from '../context/ContentContext.jsx'

const EMPTY_REQUEST = { name: '', company: '', email: '', message: '', website: '' }

function CatalogRequest({ content }) {
  const [form, setForm] = useState(EMPTY_REQUEST)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const submissionKey = useRef(newSubmissionKey())
  const doneRef = useRef(null)
  const { fields } = content
  const sample = usePreviewField('products.catalogue.done') && { reference: 'ENQ-EXAMPLE' }
  const sent = done || sample
  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  useEffect(() => {
    if (done) doneRef.current?.focus()
  }, [done])

  async function submit(e) {
    e.preventDefault()
    setError('')
    setFieldErrors({})
    setSubmitting(true)
    try {
      setDone(await api.post('/inquiries', { topic: 'catalogue', ...form, submissionKey: submissionKey.current }))
      setForm(EMPTY_REQUEST)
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
    const words = content.done
    return (
      <div className="bg-white p-8 text-center text-ink">
        <CheckCircle2 size={40} className="text-primary mx-auto mb-4" aria-hidden="true" />
        <h3 ref={doneRef} tabIndex={-1} className="text-xl font-bold font-heading text-ink mb-2 outline-none">{words.title}</h3>
        <p className="text-slate text-sm leading-relaxed">
          {sent.recipient ? <strong className="text-ink">{recipientLabel(sent.recipient)}</strong> : words.team} {words.body}
        </p>
        <p className="mt-3 text-sm text-slate">{words.reference} <strong className="text-primary">{sent.reference}</strong></p>
        <Button variant="primary" size="sm" className="mt-5" onClick={() => setDone(null)}>
          {words.again}
        </Button>
      </div>
    )
  }

  return (
    <form className="relative space-y-4 bg-white p-5 text-ink sm:p-8" onSubmit={submit} noValidate>
      {error && <Alert type="error">{error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={fields.name.label} htmlFor="cat-name" error={fieldErrors.name} required>
          <Input id="cat-name" required invalid={!!fieldErrors.name} value={form.name} onChange={setField('name')} placeholder={fields.name.placeholder} />
        </Field>
        <Field label={fields.company.label} htmlFor="cat-company">
          <Input id="cat-company" value={form.company} onChange={setField('company')} placeholder={fields.company.placeholder} />
        </Field>
      </div>
      <Field label={fields.email.label} htmlFor="cat-email" error={fieldErrors.email} required>
        <Input id="cat-email" type="email" required invalid={!!fieldErrors.email} value={form.email} onChange={setField('email')} placeholder={fields.email.placeholder} />
      </Field>
      <Field label={fields.message.label} htmlFor="cat-msg" error={fieldErrors.message} required>
        <Textarea id="cat-msg" rows={4} required invalid={!!fieldErrors.message} value={form.message} onChange={setField('message')} placeholder={fields.message.placeholder} />
      </Field>
      <PrivacyNote />
      <SpamTrap value={form.website} onChange={setField('website')} />
      <Button type="submit" variant="primary" block size="lg" loading={submitting} disabled={submitting}>
        {content.buttonLabel}
      </Button>
      <p className="text-slate text-xs text-center">
        {content.note}
      </p>
    </form>
  )
}

export default function Products() {
  const { products } = useContent().site
  const { hero, gallery, services, catalogue } = products

  usePageMeta(products.seo)

  return (
    <PageSections page="products">
      <Section id="hero">
        <PageHero content={hero}>
          <Button cta={hero.primary} size="lg">
            {hero.primary.label}
          </Button>
        </PageHero>
      </Section>

      <Section id="range"><ProductRange content={products.range} items={products.range.items} /></Section>

      <Section id="safety"><SafetyBanner /></Section>

      <Section id="gallery">
        <Block labelledBy="gallery-title" tone={gallery.tone}>
          <div className={wrap}>
            <Head id="gallery-title" eyebrow={gallery.eyebrow} title={gallery.title} lead={gallery.lead} art={gallery.art} className="mb-10 lg:mb-14" />
            <ProductSlider items={gallery.items} browseTitle={gallery.browseTitle} hint={gallery.hint} />
            <p className="soft mt-6 max-w-3xl text-[0.9375rem] leading-relaxed">{gallery.note}</p>
          </div>
        </Block>
      </Section>

      <Section id="services">
        <Block labelledBy="more-title" tone={services.tone}>
          <div className={wrap}>
            <Head id="more-title" eyebrow={services.eyebrow} title={services.title} art={services.art} />
            <Rows items={services.items} className="mt-10 lg:mt-14" />
          </div>
        </Block>
      </Section>

      <Section id="catalogue">
        <Block id="catalogue" labelledBy="catalogue-title" own="deep" tone={catalogue.tone}>
          <div className={`${wrap} grid gap-x-8 gap-y-10 lg:grid-cols-12`}>
            <div className="lg:col-span-5">
              <ColumnHead id="catalogue-title" eyebrow={catalogue.eyebrow} title={catalogue.title} />
              <p className="soft mt-5 max-w-md text-lg leading-relaxed">{catalogue.lead}</p>
              <ScienceArt kind={catalogue.art} className="mt-10" />
            </div>
            <div className="lg:col-span-6 lg:col-start-7"><CatalogRequest content={catalogue} /></div>
          </div>
        </Block>
      </Section>

      <Section id="finalCta"><CTASection /></Section>
    </PageSections>
  )
}