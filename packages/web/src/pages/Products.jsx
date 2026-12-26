import SceneArt from '../components/SceneArt.jsx'
import ScienceArt from '../components/ScienceArt.jsx'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import DoneMark from '../components/ui/DoneMark.jsx'
import PageHero from '../components/PageHero.jsx'
import SectionReveal from '../components/SectionReveal.jsx'
import ProductRange from '../components/ProductRange.jsx'
import ProductSlider from '../components/ProductSlider.jsx'
import CTASection from '../components/CTASection.jsx'
import Button from '../components/ui/Button.jsx'
import { Field, Input, Textarea } from '../components/ui/Field.jsx'
import Alert from '../components/ui/Alert.jsx'
import PrivacyNote, { recipientLabel } from '../components/PrivacyNote.jsx'
import SafetyBanner from '../components/SafetyBanner.jsx'
import SpamTrap from '../components/SpamTrap.jsx'
import { api, fieldErrorsFrom } from '../lib/api.js'
import useFirstError from '../lib/useFirstError.js'
import { newSubmissionKey } from '../lib/useRecipients.js'
import { Icon } from '../lib/icons.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import usePageMeta from '../lib/usePageMeta.js'
import { useContent } from '../context/ContentContext.jsx'

const EMPTY_REQUEST = { name: '', company: '', email: '', message: '', website: '' }

function CatalogRequest({ content }) {
  const [form, setForm] = useState(EMPTY_REQUEST)
  const [fieldErrors, setFieldErrors] = useState({})
  const formRef = useFirstError(fieldErrors)
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const submissionKey = useRef(newSubmissionKey())
  const doneRef = useRef(null)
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

  if (done) {
    return (
      <div className="rounded-2xl border border-primary/10 bg-white p-8 text-center shadow-card">
        <DoneMark className="mb-7 mt-3" />
        <h3 ref={doneRef} tabIndex={-1} className="text-xl font-bold font-heading text-ink mb-2 outline-none">Request received</h3>
        <p className="text-slate text-sm leading-relaxed">
          {done.recipient ? <strong className="text-ink">{recipientLabel(done.recipient)}</strong> : 'Our team'} will email you the catalogue and price list within one business day.
        </p>
        <p className="mt-3 text-sm text-slate">Reference <strong className="text-primary">{done.reference}</strong></p>
        <Button variant="primary" size="sm" className="mt-5" onClick={() => setDone(null)}>
          Send another request
        </Button>
      </div>
    )
  }

  return (
    <form ref={formRef} className="relative rounded-2xl border border-primary/10 bg-white p-5 shadow-card space-y-4 sm:p-8" onSubmit={submit} noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="cat-name" error={fieldErrors.name} required>
          <Input id="cat-name" required invalid={!!fieldErrors.name} value={form.name} onChange={setField('name')} placeholder="Jane Doe" />
        </Field>
        <Field label="Company" htmlFor="cat-company">
          <Input id="cat-company" value={form.company} onChange={setField('company')} placeholder="Acme Pharma Ltd" />
        </Field>
      </div>
      <Field label="Work email" htmlFor="cat-email" error={fieldErrors.email} required>
        <Input id="cat-email" type="email" required invalid={!!fieldErrors.email} value={form.email} onChange={setField('email')} placeholder="you@company.com" />
      </Field>
      <Field label="Message" htmlFor="cat-msg" error={fieldErrors.message} required>
        <Textarea id="cat-msg" rows={4} required invalid={!!fieldErrors.message} value={form.message} onChange={setField('message')} placeholder="e.g. We'd like the distributor price list and catalogue for our pharmacy chain." />
      </Field>
      <PrivacyNote />
      <SpamTrap value={form.website} onChange={setField('website')} />
      {error && <Alert type="error">{error}</Alert>}
      <Button type="submit" variant="primary" block size="md" loading={submitting} disabled={submitting}>
        {content.buttonLabel} <ArrowRight size={16} aria-hidden="true" />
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
        <PageHero scene="medicines" content={hero}>
          <Button cta={hero.primary} size="lg">
            {hero.primary.label} <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </PageHero>
      </Section>

      <Section id="range"><ProductRange art="chlorpheniramine" content={products.range} items={products.range.items} /></Section>

      <Section id="safety"><SafetyBanner /></Section>

      <Section id="gallery">
      <section className="relative isolate overflow-clip bg-ice py-16 sm:py-20 lg:py-24">
        <ScienceArt kind="tablets" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="text-center mb-12">
              <span className="eyebrow">{gallery.eyebrow}</span>
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-ink mt-3">
                {gallery.title}
              </h2>
              {gallery.lead && <p className="text-slate mt-4 max-w-2xl mx-auto">{gallery.lead}</p>}
            </div>
          </SectionReveal>

          <SectionReveal>
            <ProductSlider items={gallery.items} browseTitle={gallery.browseTitle} />
          </SectionReveal>

          <p className="text-center text-xs text-slate mt-8">
            {gallery.note}
          </p>
        </div>
      </section>

      </Section>

      <Section id="services">
      <section className="relative isolate overflow-clip py-16 sm:py-20 lg:py-24">
        <ScienceArt kind="glass" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="text-center mb-14">
              <span className="eyebrow">{services.eyebrow}</span>
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-ink mt-3">
                {services.title}
              </h2>
            </div>
          </SectionReveal>
          <div className="grid sm:grid-cols-2 gap-6">
            {services.items.map((s, i) => (
              <SectionReveal key={`${s.title}-${i}`} delay={i * 100} className="h-full">
                <div className="lift lift-line card card-hover h-full p-8 max-[16rem]:p-4">
                  <div className="flex max-[16rem]:flex-wrap items-center gap-4 mb-5">
                    <div className="icon-tile w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center shrink-0">
                      <Icon name={s.icon} size={26} className="text-primary" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-bold text-ink font-heading">{s.title}</h3>
                  </div>
                  <p className="text-slate text-sm leading-relaxed">{s.desc}</p>
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      </Section>

      <Section id="catalogue" fixed>
      <section id="catalogue" className="relative isolate overflow-clip py-16 sm:py-20 lg:py-24 scroll-mt-24">
        <ScienceArt kind="trimethoprim" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="relative overflow-hidden rounded-3xl border border-primary/10 bg-ice p-5 sm:p-10 shadow-card lg:p-14">
              <div className="relative grid gap-10 lg:grid-cols-2 lg:items-center">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="text-primary text-sm font-semibold">{catalogue.eyebrow}</span>
                  </div>
                  <h2 className="font-heading text-3xl font-semibold tracking-tight text-ink md:text-4xl">{catalogue.title}</h2>
                  <p className="leading-relaxed text-slate">
                    {catalogue.lead}
                  </p>
                  <SceneArt scene="letter" className="mx-auto w-56 pt-4 sm:w-72 lg:w-88 lg:pt-8" />
                </div>
                <CatalogRequest content={catalogue} />
              </div>
            </div>
          </SectionReveal>
        </div>
      </section>

      </Section>

      <Section id="finalCta"><CTASection /></Section>
    </PageSections>
  )
}