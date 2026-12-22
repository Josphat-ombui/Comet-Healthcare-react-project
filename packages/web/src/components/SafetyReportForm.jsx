import { useEffect, useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, Lock, Send } from 'lucide-react'
import {
  MEDICINE_ACTIONS, OUTCOMES, PRIORITY, PROBLEM_TYPES, REPORTER_ROLES, REPORT_KINDS, SERIOUSNESS, SEXES,
  isAdverseEvent, isProductComplaint,
} from '../../../shared/src/safety.js'
import { api, fieldErrorsFrom } from '../lib/api.js'
import { contactHref } from '../lib/site.js'
import { newSubmissionKey } from '../lib/useRecipients.js'
import Alert from './ui/Alert.jsx'
import Button from './ui/Button.jsx'
import Choices from './ui/Choices.jsx'
import { Field, Input, Select, Textarea } from './ui/Field.jsx'
import SpamTrap from './SpamTrap.jsx'

const EMPTY = {
  about: '', productName: '', batchNumber: '', expiryDate: '', dose: '', reason: '', started: '', stopped: '', action: '',
  eventDescription: '', eventStarted: '', seriousness: [], outcome: '', otherMedicines: '', medicalHistory: '',
  patientInitials: '', patientAge: '', patientSex: '', problemType: '', problemDescription: '', boughtFrom: '', sampleKept: '',
  role: '', name: '', organisation: '', phone: '', email: '', contactOk: false, consent: false, website: '',
}

const HEALTH_WORKERS = ['DOCTOR', 'PHARMACIST', 'NURSE', 'OTHER_HEALTH_WORKER']
const YES_NO = { YES: 'Yes', NO: 'No' }

/** "None of these" and the other answers rule each other out. */
function toggleSeriousness(chosen, code) {
  if (chosen.includes(code)) return chosen.filter((item) => item !== code)
  return code === 'NONE' ? ['NONE'] : [...chosen.filter((item) => item !== 'NONE'), code]
}

function Part({ title, lead, children }) {
  return (
    <section className="space-y-5 border-t border-mist pt-8">
      <div>
        <h3 className="text-xl font-semibold text-ink">{title}</h3>
        {lead && <p className="mt-1 text-sm leading-relaxed text-slate">{lead}</p>}
      </div>
      {children}
    </section>
  )
}

function CallOrWrite({ phone, email }) {
  return (
    <>
      call <a href={contactHref(phone)} className="whitespace-nowrap font-semibold underline">{phone}</a> or
      write to <a href={contactHref(email, 'mailto')} className="break-words font-semibold underline">{email}</a>
    </>
  )
}

function Received({ result, phone, email, onAgain }) {
  const headingRef = useRef(null)
  useEffect(() => headingRef.current?.focus(), [])
  const urgent = result.priority > PRIORITY.ROUTINE
  return (
    <div className="text-center">
      <CheckCircle2 size={44} className="mx-auto text-success" aria-hidden="true" />
      <h2 ref={headingRef} tabIndex={-1} className="mt-4 text-2xl font-semibold text-ink outline-none">Thank you. Your report is saved.</h2>
      <p className="mt-5 text-sm text-slate">Your reference</p>
      <p className="text-2xl font-bold text-primary">{result.reference}</p>
      <p className="mx-auto mt-4 max-w-md leading-relaxed text-slate">
        Please write it down. It has gone to our medicine safety team only.
        {result.emailed && <> We also sent the reference to <strong className="break-all text-ink">{result.sentTo}</strong>.</>}
      </p>
      {(urgent || !result.notified) && (
        <Alert type="warning" title={urgent ? 'Please contact us now as well' : 'Our email alert is delayed'} className="mx-auto mt-6 max-w-lg text-left">
          Because {urgent ? 'this is serious, ' : 'the team may see your report late, '}
          <CallOrWrite phone={phone} email={email} /> and give this reference.
        </Alert>
      )}
      <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-slate">
        Keep the medicine and its pack if you still have them. If someone is unwell, see a doctor now.
      </p>
      <Button variant="outline" size="sm" className="mt-6" onClick={onAgain}>Make another report</Button>
    </div>
  )
}

export default function SafetyReportForm({ content, phone, email }) {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const submissionKey = useRef(newSubmissionKey())
  const formRef = useRef(null)

  const change = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const bind = (key) => ({
    id: `sr-${key}`, value: form[key], invalid: !!errors[key], onChange: (e) => change(key, e.target.value),
  })
  const choice = (key) => ({ id: `sr-${key}`, value: form[key], error: errors[key], onChange: (code) => change(key, code) })
  const field = (key) => ({ htmlFor: `sr-${key}`, error: errors[key] })

  const event = isAdverseEvent(form.about)
  const problem = isProductComplaint(form.about)

  // Take people to the first answer that needs attention.
  useEffect(() => {
    if (!Object.keys(errors).length) return
    const marked = [...formRef.current.querySelectorAll('[id^="sr-"]')].find((node) => errors[node.id.slice(3)])
    const target = marked?.matches('fieldset') ? marked.querySelector('input') : marked
    target?.focus({ preventScroll: true })
    marked?.scrollIntoView({ block: 'center' })
  }, [errors])

  async function submit(e) {
    e.preventDefault()
    setErrors({})
    setFailure('')
    setSubmitting(true)
    try {
      const saved = await api.post('/safety-reports', { ...form, submissionKey: submissionKey.current })
      setResult({ ...saved, sentTo: form.email })
      setForm(EMPTY)
      submissionKey.current = newSubmissionKey()
    } catch (err) {
      const found = fieldErrorsFrom(err.data || {})
      if (Object.keys(found).length) setErrors(found)
      else setFailure(err.status === 409 || err.status === 429 ? err.message : 'Your report was not sent.')
    } finally {
      setSubmitting(false)
    }
  }

  if (result) return <Received result={result} phone={phone} email={email} onAgain={() => setResult(null)} />

  const wrong = Object.keys(errors).length
  return (
    <>
      <h2 className="text-2xl font-semibold text-ink sm:text-3xl">{content.title}</h2>
      <p className="mt-2 leading-relaxed text-slate">{content.lead}</p>
      <form ref={formRef} onSubmit={submit} noValidate className="relative mt-8 space-y-8">
        <Choices {...choice('about')} legend="What are you reporting?" required choices={REPORT_KINDS} />

        {form.about && (
          <>
            <Part title="The product" lead="The batch number and expiry date are printed on the pack, the blister or the bottle.">
              <Field label="Product name" {...field('productName')} required>
                <Input {...bind('productName')} required autoComplete="off" />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Batch number" {...field('batchNumber')}>
                  <Input {...bind('batchNumber')} autoComplete="off" />
                </Field>
                <Field label="Expiry date" {...field('expiryDate')}>
                  <Input {...bind('expiryDate')} autoComplete="off" />
                </Field>
              </div>
            </Part>

            {event && (
              <>
                <Part title="What happened">
                  <Field label="Describe the side effect or harm" {...field('eventDescription')} required>
                    <Textarea {...bind('eventDescription')} rows={5} required />
                  </Field>
                  <Choices
                    {...choice('seriousness')}
                    legend="Did any of these happen?"
                    hint="Choose all that apply."
                    required
                    choices={SERIOUSNESS}
                    onChange={(code) => change('seriousness', toggleSeriousness(form.seriousness, code))}
                  />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="When did it start?" {...field('eventStarted')} hint="A rough date is fine.">
                      <Input {...bind('eventStarted')} autoComplete="off" />
                    </Field>
                    <Field label="How is the person now?" {...field('outcome')}>
                      <Select {...bind('outcome')}>
                        <option value="">Choose</option>
                        {Object.entries(OUTCOMES).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
                      </Select>
                    </Field>
                  </div>
                </Part>

                <Part title="How the medicine was used">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Dose, and how often" {...field('dose')} hint="For example, 2 tablets three times a day.">
                      <Input {...bind('dose')} autoComplete="off" />
                    </Field>
                    <Field label="What was it taken for?" {...field('reason')}>
                      <Input {...bind('reason')} autoComplete="off" />
                    </Field>
                    <Field label="First taken on" {...field('started')}>
                      <Input {...bind('started')} autoComplete="off" />
                    </Field>
                    <Field label="Last taken on" {...field('stopped')}>
                      <Input {...bind('stopped')} autoComplete="off" />
                    </Field>
                  </div>
                  <Field label="What was done about the medicine?" {...field('action')}>
                    <Select {...bind('action')}>
                      <option value="">Choose</option>
                      {Object.entries(MEDICINE_ACTIONS).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
                    </Select>
                  </Field>
                  <Field label="Other medicines taken at the same time" {...field('otherMedicines')} hint="Include herbal medicines and supplements. Write “none” if there were none.">
                    <Textarea {...bind('otherMedicines')} rows={2} />
                  </Field>
                </Part>

                <Part title="The person affected" lead="Give at least one of these if you can. Please do not write their full name.">
                  <div className="grid gap-5 sm:grid-cols-3">
                    <Field label="Initials" {...field('patientInitials')}>
                      <Input {...bind('patientInitials')} autoComplete="off" maxLength={10} />
                    </Field>
                    <Field label="Age" {...field('patientAge')}>
                      <Input {...bind('patientAge')} autoComplete="off" />
                    </Field>
                    <Field label="Sex" {...field('patientSex')}>
                      <Select {...bind('patientSex')}>
                        <option value="">Choose</option>
                        {Object.entries(SEXES).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
                      </Select>
                    </Field>
                  </div>
                  <Field label="Other illnesses, allergies, pregnancy or breastfeeding" {...field('medicalHistory')} hint="Only what may matter for this report.">
                    <Textarea {...bind('medicalHistory')} rows={2} />
                  </Field>
                </Part>
              </>
            )}

            {problem && (
              <Part title="The problem with the product" lead="Please keep the product and its pack. We may ask to see them.">
                <Choices {...choice('problemType')} legend="What kind of problem is it?" required choices={PROBLEM_TYPES} columns />
                <Field label="Describe the problem" {...field('problemDescription')} required>
                  <Textarea {...bind('problemDescription')} rows={4} required />
                </Field>
                <Field label="Where did you get it?" {...field('boughtFrom')} hint="The pharmacy, hospital or shop, and the town.">
                  <Input {...bind('boughtFrom')} autoComplete="off" />
                </Field>
                <Choices {...choice('sampleKept')} legend="Do you still have the product?" choices={YES_NO} columns />
              </Part>
            )}

            <Part title="About you" lead="Give a phone number or an email address, whichever you prefer.">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="You are" {...field('role')} required>
                  <Select {...bind('role')} required>
                    <option value="">Choose</option>
                    {Object.entries(REPORTER_ROLES).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
                  </Select>
                </Field>
                <Field label="Your name" {...field('name')} required>
                  <Input {...bind('name')} required autoComplete="name" />
                </Field>
                <Field label="Phone number" {...field('phone')}>
                  <Input {...bind('phone')} type="tel" autoComplete="tel" />
                </Field>
                <Field label="Email address" {...field('email')}>
                  <Input {...bind('email')} type="email" autoComplete="email" />
                </Field>
              </div>
              {HEALTH_WORKERS.includes(form.role) && (
                <Field label="Hospital, clinic or pharmacy" {...field('organisation')}>
                  <Input {...bind('organisation')} autoComplete="organization" />
                </Field>
              )}
            </Part>

            <Part title="Your permission">
              <p className="flex items-start gap-2.5 border-l-4 border-azure bg-primary-50 px-4 py-3 text-sm leading-relaxed text-ink">
                <Lock size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  Health information is sensitive. We use it only for medicine safety, and may share it with the Pharmacy and
                  Poisons Board. <a href="#privacy" className="font-semibold text-primary underline">Read how we use it</a>.
                </span>
              </p>
              <div>
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink">
                  <input
                    id="sr-consent" type="checkbox" required checked={form.consent} onChange={(e) => change('consent', e.target.checked)}
                    aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? 'sr-consent-error' : undefined}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
                  />
                  <span>
                    I agree that Comet Healthcare may use the information in this report, including health information, as described
                    in the privacy notice. If it is about someone else, I have told them where I could.
                    <span className="text-danger" aria-hidden="true"> *</span>
                  </span>
                </label>
                {errors.consent && <p id="sr-consent-error" className="field-error"><AlertCircle size={13} aria-hidden="true" /> {errors.consent}</p>}
              </div>
              <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink">
                <input id="sr-contactOk" type="checkbox" checked={form.contactOk} onChange={(e) => change('contactOk', e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-primary" />
                <span>The medicine safety team may contact me for more details.</span>
              </label>
              <SpamTrap value={form.website} onChange={(e) => change('website', e.target.value)} />
              {wrong > 0 && <Alert type="error">{wrong === 1 ? 'One answer needs' : `${wrong} answers need`} your attention. Your report has not been sent yet.</Alert>}
              {failure && (
                <Alert type="error" title={failure}>
                  What you wrote is still here. Please try again, or <CallOrWrite phone={phone} email={email} />.
                </Alert>
              )}
              <Button type="submit" size="lg" loading={submitting} disabled={submitting} className="w-full sm:w-auto">
                {content.sendLabel} <Send size={16} aria-hidden="true" />
              </Button>
            </Part>
          </>
        )}
      </form>
    </>
  )
}
