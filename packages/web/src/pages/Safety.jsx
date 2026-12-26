import { useEffect, useState } from 'react'
import { ExternalLink, TriangleAlert } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import SafetyReportForm from '../components/SafetyReportForm.jsx'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import { Block, Columns, Head, wrap } from '../components/ui/Layout.jsx'
import { useContent } from '../context/ContentContext.jsx'
import { api } from '../lib/api.js'
import { contactHref } from '../lib/site.js'
import { usePreviewField } from '../lib/preview.js'
import usePageMeta from '../lib/usePageMeta.js'

/**
 * False only when the server says nobody has confirmed the address for safety
 * reports. If the server cannot be asked, sending a report will say so.
 */
function useFormOpen() {
  const [open, setOpen] = useState(true)
  useEffect(() => {
    let active = true
    api.get('/safety-reports').then((data) => active && setOpen(data?.open !== false)).catch(() => {})
    return () => { active = false }
  }, [])
  return open
}

function ContactRow({ title, children }) {
  return (
    <div className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[12rem_1fr]">
      <dt className="soft">{title}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  )
}

export default function Safety() {
  const { safety, global } = useContent().site
  const { hero, contact, what, form, next, privacy } = safety
  const open = useFormOpen()
  const closed = usePreviewField('safety.form.closed')
  const phone = contact.phone || global.phone
  // Never point people to a mailbox that nobody has confirmed they read.
  const email = open ? contact.email : global.email

  usePageMeta(safety.seo)

  return (
    <PageSections page="safety">
      <Section id="hero">
        <PageHero content={hero}>
          <Button cta={hero.primary} size="lg">{hero.primary.label}</Button>
        </PageHero>
      </Section>

      <Section id="contact" fixed>
        <Block labelledBy="safety-contact-title" className="py-12 lg:py-20">
          <div className={`${wrap} grid gap-x-8 gap-y-12 lg:grid-cols-12`}>
            <div className="border-t-4 border-danger bg-danger-light p-6 sm:p-8 lg:col-span-6">
              <h2 className="flex items-start gap-3 text-2xl font-semibold">
                <TriangleAlert size={26} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" /> {contact.urgentTitle}
              </h2>
              <p className="mt-3 text-lg leading-relaxed">{contact.urgentBody}</p>
            </div>
            <div className="lg:col-span-5 lg:col-start-8">
              <h2 id="safety-contact-title" className="text-2xl font-semibold">{contact.title}</h2>
              <p className="soft mt-1">{contact.lead}</p>
              <dl className="mt-5 divide-y divide-mist border-y border-mist">
                <ContactRow title={contact.callTitle}>
                  <a href={contactHref(phone)} className="tap text-lg font-semibold hover:text-primary hover:underline">{phone}</a>
                </ContactRow>
                <ContactRow title={contact.emailTitle}>
                  <a href={contactHref(email, 'mailto')} className="tap wrap-anywhere text-lg font-semibold hover:text-primary hover:underline">{email}</a>
                </ContactRow>
                <ContactRow title={contact.hoursTitle}>{global.hours}</ContactRow>
              </dl>
            </div>
          </div>
        </Block>
      </Section>

      <Section id="what">
        <Block labelledBy="what-title" tone={what.tone}>
          <div className={wrap}>
            <Head id="what-title" eyebrow={what.eyebrow} title={what.title} art={what.art} />
            <Columns items={what.items} className="mt-10 md:grid-cols-3" />
          </div>
        </Block>
      </Section>

      <Section id="form" fixed>
        <section id="report" className="scroll-mt-24 py-16 lg:py-24" aria-label={form.title}>
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div>
              {open && !closed ? <SafetyReportForm content={form} phone={phone} email={email} /> : (
                <Alert type="warning" title={form.closed.title}>
                  {form.closed.body}
                </Alert>
              )}
            </div>
          </div>
        </section>
      </Section>

      <Section id="next">
        <Block labelledBy="next-title" tone={next.tone}>
          <div className={wrap}>
            <Head id="next-title" eyebrow={next.eyebrow} title={next.title} art={next.art} />
            <Columns numbered items={next.items} className="mt-10 md:grid-cols-3" />
            <div className="mt-12 flex flex-col items-start gap-x-8 gap-y-4 border-t border-ink/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-2xl leading-relaxed">{next.boardText}</p>
              <Button cta={next.boardLink} variant="outline" className="shrink-0">{next.boardLink.label} <ExternalLink size={15} aria-hidden="true" /></Button>
            </div>
          </div>
        </Block>
      </Section>

      <Section id="privacy" fixed>
        <Block id="privacy" labelledBy="privacy-title" tone={privacy.tone}>
          <div className={wrap}>
            <Head id="privacy-title" eyebrow={privacy.eyebrow} title={privacy.title} art={privacy.art} />
            <dl className="mt-10 divide-y divide-mist border-y border-mist lg:mt-14">
              {privacy.items.map((item, i) => (
                <div key={i} className="grid gap-x-8 gap-y-1.5 py-5 md:grid-cols-12">
                  <dt className="text-lg font-semibold md:col-span-4">{item.title}</dt>
                  <dd className="soft leading-relaxed md:col-span-7">{item.desc}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Block>
      </Section>
    </PageSections>
  )
}
