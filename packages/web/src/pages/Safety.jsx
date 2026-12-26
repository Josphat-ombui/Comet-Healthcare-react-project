import { useEffect, useState } from 'react'
import { ArrowRight, Clock, ExternalLink, Mail, Phone, TriangleAlert } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import PageSections, { Section } from '../components/PageSections.jsx'
import SafetyReportForm from '../components/SafetyReportForm.jsx'
import { Reveal, Stagger, StaggerItem } from '../components/home/motion.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import { useContent } from '../context/ContentContext.jsx'
import { api } from '../lib/api.js'
import { Icon } from '../lib/icons.jsx'
import { contactHref } from '../lib/site.js'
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

function ContactRow({ icon: RowIcon, title, children }) {
  return (
    <li className="flex items-start gap-4">
      <RowIcon size={20} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <div className="mt-0.5 text-slate">{children}</div>
      </div>
    </li>
  )
}

export default function Safety() {
  const { safety, global } = useContent().site
  const { hero, contact, what, form, next, privacy } = safety
  const open = useFormOpen()
  const phone = contact.phone || global.phone
  // Never point people to a mailbox that nobody has confirmed they read.
  const email = open ? contact.email : global.email

  usePageMeta(safety.seo)

  return (
    <PageSections page="safety">
      <Section id="hero">
        <PageHero scene="report" content={hero}>
          <Button cta={hero.primary} size="lg">{hero.primary.label} <ArrowRight size={16} aria-hidden="true" /></Button>
        </PageHero>
      </Section>

      <Section id="contact" fixed>
        <section className="py-12 lg:py-16" aria-labelledby="safety-contact-title">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div className="note-bar bg-danger-light p-6 before:bg-danger sm:rounded-3xl sm:p-8">
              <h2 className="flex items-center gap-3 text-xl font-semibold text-ink">
                <TriangleAlert size={24} className="shrink-0 text-danger" aria-hidden="true" /> {contact.urgentTitle}
              </h2>
              <p className="mt-3 leading-relaxed text-ink">{contact.urgentBody}</p>
            </div>
            <div className="rounded-3xl border border-mist bg-white p-6 shadow-card sm:p-8">
              <h2 id="safety-contact-title" className="text-xl font-semibold text-ink">{contact.title}</h2>
              <p className="mt-1 text-slate">{contact.lead}</p>
              <ul className="mt-5 space-y-4">
                <ContactRow icon={Phone} title={contact.callTitle}>
                  <a href={contactHref(phone)} className="tap font-semibold text-primary hover:underline">{phone}</a>
                </ContactRow>
                <ContactRow icon={Mail} title={contact.emailTitle}>
                  <a href={contactHref(email, 'mailto')} className="tap wrap-anywhere font-semibold text-primary hover:underline">{email}</a>
                </ContactRow>
                <ContactRow icon={Clock} title={contact.hoursTitle}>{global.hours}</ContactRow>
              </ul>
            </div>
          </div>
        </section>
      </Section>

      <Section id="what">
        <section className="bg-ice py-16 lg:py-20" aria-labelledby="what-title">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal><SectionHeading id="what-title" eyebrow={what.eyebrow} title={what.title} /></Reveal>
            <Stagger as="ul" from="tilt" className="mt-10 grid gap-6 md:grid-cols-3">
              {what.items.map((item, i) => (
                <StaggerItem as="li" key={i} className="grid">
                  <div className="lift lift-line rounded-2xl bg-white p-6 shadow-card sm:p-7">
                  <Icon name={item.icon} size={26} className="text-primary" aria-hidden="true" />
                  <h3 className="mt-4 text-lg font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 leading-relaxed text-slate">{item.desc}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      </Section>

      <Section id="form" fixed>
        <section id="report" className="scroll-mt-24 py-16 lg:py-20" aria-label={form.title}>
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="card p-5 sm:p-8 lg:p-10">
              {open ? <SafetyReportForm content={form} phone={phone} email={email} /> : (
                <Alert type="warning" title="The online form is not open yet">
                  Please report by phone or email, using the details on this page.
                </Alert>
              )}
            </div>
          </div>
        </section>
      </Section>

      <Section id="next">
        <section className="bg-ice py-16 lg:py-20" aria-labelledby="next-title">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal><SectionHeading id="next-title" eyebrow={next.eyebrow} title={next.title} /></Reveal>
            <Stagger as="ol" from="flip" className="mt-10 grid gap-6 md:grid-cols-3">
              {next.items.map((item, i) => (
                <StaggerItem as="li" key={i} className="grid">
                  <div className="lift lift-line rounded-2xl bg-white p-6 shadow-card sm:p-7">
                  <span className="text-3xl font-semibold text-primary" aria-hidden="true">{i + 1}</span>
                  <h3 className="mt-3 text-lg font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 leading-relaxed text-slate">{item.desc}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <div className="note-bar mt-8 flex flex-col gap-4 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="leading-relaxed text-ink">{next.boardText}</p>
              <Button cta={next.boardLink} variant="outline" className="shrink-0">{next.boardLink.label} <ExternalLink size={15} aria-hidden="true" /></Button>
            </div>
          </div>
        </section>
      </Section>

      <Section id="privacy" fixed>
        <section id="privacy" className="scroll-mt-24 py-16 lg:py-20" aria-labelledby="privacy-title">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal><SectionHeading id="privacy-title" eyebrow={privacy.eyebrow} title={privacy.title} /></Reveal>
            <Stagger as="dl" className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
              {privacy.items.map((item, i) => (
                <StaggerItem key={i}>
                  <dt className="text-lg font-semibold text-ink">{item.title}</dt>
                  <dd className="mt-1.5 leading-relaxed text-slate">{item.desc}</dd>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      </Section>
    </PageSections>
  )
}
