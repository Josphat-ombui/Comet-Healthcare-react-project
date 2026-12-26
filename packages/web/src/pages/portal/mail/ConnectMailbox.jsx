import { useState } from 'react'
import { Lock, MailCheck } from 'lucide-react'
import { api } from '../../../lib/api.js'
import Alert from '../../../components/ui/Alert.jsx'
import Button from '../../../components/ui/Button.jsx'
import { Field, Input } from '../../../components/ui/Field.jsx'

export default function ConnectMailbox({ account, onConnected }) {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function connect(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      onConnected(await api.put('/mail/connection', { password }))
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  if (!account.available) return <Alert type="info" title="Email is not set up yet">An administrator needs to add the mail server settings to this website first.</Alert>

  const again = account.reconnect
  return (
    <div className="card mx-auto max-w-xl p-6 sm:p-9">
      <MailCheck size={30} className="text-primary" aria-hidden="true" />
      <h2 className="mt-4 font-heading text-2xl font-bold text-ink">{again ? 'Enter your mailbox password again' : 'Open your email here'}</h2>
      {again && <p className="mt-2 leading-relaxed text-slate">The password saved here can no longer be opened. Your emails are safe in your mailbox, and your signature is kept.</p>}
      <p className="mt-2 leading-relaxed text-slate">
        Read and send email as <strong className="wrap-anywhere font-semibold text-ink">{account.address}</strong>, to colleagues and to anyone outside Comet.{again ? '' : ' You only do this once.'}
      </p>
      <form onSubmit={connect} className="mt-6">
        <input type="text" name="username" autoComplete="username" value={account.address} readOnly hidden />
        <Field label="Mailbox password" htmlFor="mailbox-password" error={error} hint="The password you use for this address in webmail or on your phone. It can differ from your portal password.">
          <Input id="mailbox-password" type="password" autoComplete="off" value={password} invalid={Boolean(error)} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Button type="submit" block className="mt-5" loading={busy} disabled={busy || !password}>{busy ? 'Opening your mailbox' : 'Open my email'}</Button>
      </form>
      <p className="mt-5 flex items-start gap-2.5 text-sm text-slate">
        <Lock size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
        <span>Your password is stored encrypted. Administrators cannot open your email here, and you can disconnect at any time.</span>
      </p>
    </div>
  )
}
