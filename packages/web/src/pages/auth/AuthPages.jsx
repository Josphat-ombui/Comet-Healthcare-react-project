import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, MailCheck, KeyRound } from 'lucide-react'
import { api, fieldErrorsFrom } from '../../lib/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { Field, Input } from '../../components/ui/Field.jsx'
import Button from '../../components/ui/Button.jsx'
import Alert from '../../components/ui/Alert.jsx'
import { useContent } from '../../context/ContentContext.jsx'
import { IS_PREVIEW, usePreviewField } from '../../lib/preview.js'
import ScienceArt from '../../components/art/ScienceArt.jsx'

// The rule the server keeps for passwords.
const PASSWORD_RULE = 'At least 12 characters, with upper and lower case letters, a number and a symbol.'

function AuthShell({ section, title, subtitle, children }) {
  const { look } = useContent().site.account
  return (
    <section data-edit={IS_PREVIEW ? `account.${section}` : undefined} className="bg-white lg:grid lg:min-h-[calc(100svh-var(--nav-h))] lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md self-center px-4 py-12 lg:py-20">
        <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
        <p className="soft mb-8 mt-3 leading-relaxed">{subtitle}</p>
        {children}
      </div>
      <div className="hidden flex-col items-center justify-center bg-ice p-12 lg:flex">
        <ScienceArt kind={look.art} className="w-full" />
        <ScienceArt kind={look.art2} className="mt-14 w-full" />
      </div>
    </section>
  )
}

export default function AuthPages({ mode }) {
  const { login, register, user: account } = useAuth()
  // The website editor shows these pages to someone who is signed in.
  const user = IS_PREVIEW ? null : account
  const words = useContent().site.account[mode]
  const sampleDone = usePreviewField(`account.${mode}.done`, `account.${mode}.signInLabel`)
  const navigate = useNavigate()
  const [params] = useSearchParams()

  // Already signed in → straight to portal.
  useEffect(() => {
    if (user) navigate(user.role === 'ADMIN' ? '/portal/admin' : '/portal', { replace: true })
  }, [user, navigate])

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    company: '',
    phone: '',
    email: '',
    password: '',
    confirm: '',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [sentInfo, setInfo] = useState('')
  const info = sentInfo || (sampleDone && words.done)
  const [submitting, setSubmitting] = useState(false)
  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  if (user) return null

  function applyError(err) {
    const fieldMap = fieldErrorsFrom(err.data || {})
    if (Object.keys(fieldMap).length) setFieldErrors(fieldMap)
    setError(err.message)
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setFieldErrors({})
    setSubmitting(true)
    try {
      if (mode === 'login') {
        const me = await login(form.email, form.password)
        navigate(me.role === 'ADMIN' ? '/portal/admin' : '/portal', { replace: true })
      } else if (mode === 'register') {
        if (form.password !== form.confirm) {
          setFieldErrors({ confirm: 'Passwords do not match' })
          setError('')
          setSubmitting(false)
          return
        }
        await register({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          password: form.password,
          company: form.company,
          phone: form.phone,
        })
        navigate('/portal', { replace: true })
      } else if (mode === 'forgot') {
        await api.post('/auth/forgot-password', { email: form.email })
        setInfo(words.done)
      } else if (mode === 'reset') {
        const token = params.get('token')
        if (!token) {
          setError('This reset link is missing its token. Please request a new one.')
          setSubmitting(false)
          return
        }
        if (form.password !== form.confirm) {
          setFieldErrors({ confirm: 'Passwords do not match' })
          setError('')
          setSubmitting(false)
          return
        }
        await api.post('/auth/reset-password', { token, password: form.password })
        setInfo(words.done)
        setForm((f) => ({ ...f, password: '', confirm: '' }))
      }
    } catch (err) {
      applyError(err)
    } finally {
      setSubmitting(false)
    }
  }

  if (mode === 'forgot') {
    return (
      <AuthShell section={mode} title={words.title} subtitle={words.lead}>
        {info && <div className="mb-5"><Alert type="success"><span className="inline-flex items-center gap-2"><MailCheck size={16} aria-hidden="true" /> {info}</span></Alert></div>}
        {error && !info && <div className="mb-5"><Alert type="error">{error}</Alert></div>}
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label={words.email.label} htmlFor="fg-email" required>
            <Input id="fg-email" type="email" required value={form.email} onChange={setField('email')} placeholder={words.email.placeholder} autoComplete="email" />
          </Field>
          <Button type="submit" block loading={submitting}>
            {words.sendLabel} <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </form>
        <div className="footer">
          <Link to="/login" className="tap text-primary font-semibold hover:underline">{words.backLabel}</Link>
        </div>
      </AuthShell>
    )
  }

  if (mode === 'reset') {
    return (
      <AuthShell section={mode} title={words.title} subtitle={PASSWORD_RULE}>
        {info ? (
          <div className="space-y-5">
            <Alert type="success"><span className="inline-flex items-center gap-2"><KeyRound size={16} aria-hidden="true" /> {info}</span></Alert>
            <Button to="/login" block>{words.signInLabel}</Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4" noValidate>
            {error && <Alert type="error">{error}</Alert>}
            <Field label={words.password.label} htmlFor="rs-pass" required>
              <Input id="rs-pass" type="password" required value={form.password} onChange={setField('password')} placeholder="••••••••" autoComplete="new-password" />
            </Field>
            <Field label={words.confirm.label} htmlFor="rs-pass2" error={fieldErrors.confirm} required>
              <Input id="rs-pass2" type="password" required invalid={!!fieldErrors.confirm} value={form.confirm} onChange={setField('confirm')} placeholder={words.confirm.placeholder} autoComplete="new-password" />
            </Field>
            <Button type="submit" block loading={submitting}>{words.sendLabel}</Button>
          </form>
        )}
      </AuthShell>
    )
  }

  const isLogin = mode === 'login'
  return (
    <AuthShell
      section={mode}
      title={words.title}
      subtitle={words.lead}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <Alert type="error">{error}</Alert>}
        {!isLogin && (
          <>
            <div className="grid gap-4 min-[22rem]:grid-cols-2">
              <Field label={words.firstName.label} htmlFor="a-first" error={fieldErrors.firstName} required>
                <Input id="a-first" required invalid={!!fieldErrors.firstName} value={form.firstName} onChange={setField('firstName')} placeholder={words.firstName.placeholder} autoComplete="given-name" />
              </Field>
              <Field label={words.lastName.label} htmlFor="a-last" error={fieldErrors.lastName} required>
                <Input id="a-last" required invalid={!!fieldErrors.lastName} value={form.lastName} onChange={setField('lastName')} placeholder={words.lastName.placeholder} autoComplete="family-name" />
              </Field>
            </div>
            <Field label={words.company.label} htmlFor="a-company">
              <Input id="a-company" value={form.company} onChange={setField('company')} placeholder={words.company.placeholder} autoComplete="organization" />
            </Field>
          </>
        )}
        <Field label={words.email.label} htmlFor="a-email" error={fieldErrors.email} required>
          <Input id="a-email" type="email" required invalid={!!fieldErrors.email} value={form.email} onChange={setField('email')} placeholder={words.email.placeholder} autoComplete="email" />
        </Field>
        {!isLogin && (
          <Field label={words.phone.label} htmlFor="a-phone">
            <Input id="a-phone" type="tel" value={form.phone} onChange={setField('phone')} placeholder={words.phone.placeholder} autoComplete="tel" />
          </Field>
        )}
        <Field label={words.password.label} htmlFor="a-pass" error={fieldErrors.password} hint={isLogin ? undefined : PASSWORD_RULE} required>
          <Input id="a-pass" type="password" required invalid={!!fieldErrors.password} value={form.password} onChange={setField('password')} placeholder="••••••••" autoComplete={isLogin ? 'current-password' : 'new-password'} />
        </Field>
        {!isLogin && (
          <Field label={words.confirm.label} htmlFor="a-conf" error={fieldErrors.confirm} required>
            <Input id="a-conf" type="password" required invalid={!!fieldErrors.confirm} value={form.confirm} onChange={setField('confirm')} placeholder={words.confirm.placeholder} autoComplete="new-password" />
          </Field>
        )}
        {isLogin && (
          <div className="flex justify-end">
            <Link to="/forgot-password" className="tap text-xs font-semibold text-primary hover:underline">{words.forgotLabel}</Link>
          </div>
        )}
        <Button type="submit" block loading={submitting}>
          {words.sendLabel} <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </form>
      <div className="flex flex-wrap items-center justify-center gap-1.5 mt-6 text-sm text-slate">
        {words.otherText} <Link to={isLogin ? '/register' : '/login'} className="tap font-semibold text-primary hover:underline">{words.otherLabel}</Link>
      </div>
    </AuthShell>
  )
}