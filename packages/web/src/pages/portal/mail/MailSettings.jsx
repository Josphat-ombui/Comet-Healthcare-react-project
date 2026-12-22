import { useState } from 'react'
import { api } from '../../../lib/api.js'
import { useToast } from '../../../context/ToastContext.jsx'
import Button from '../../../components/ui/Button.jsx'
import { Field, Input, Textarea } from '../../../components/ui/Field.jsx'
import Modal from '../../../components/ui/Modal.jsx'

export default function MailSettings({ account, onClose, onSaved }) {
  const { push } = useToast()
  const [name, setName] = useState(account.name)
  const [signature, setSignature] = useState(account.signature)
  const [busy, setBusy] = useState('')

  async function run(action, message) {
    setBusy(message)
    try {
      onSaved(await action())
      push(message, 'success')
    } catch (err) {
      push(err.message, 'error')
      setBusy('')
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Email settings"
      labelledBy="mail-settings-title"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={Boolean(busy)}>Close</Button>
          <Button disabled={Boolean(busy) || name.trim().length < 2} onClick={() => run(() => api.patch('/mail/settings', { name, signature }), 'Email settings saved')}>Save</Button>
        </>
      }
    >
      <div className="grid gap-5">
        <Field label="Your name" htmlFor="mail-name" hint="People see this name when your email arrives.">
          <Input id="mail-name" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Signature" htmlFor="mail-signature" hint="Added to the end of every new email. You can still change it while writing.">
          <Textarea id="mail-signature" rows={4} value={signature} maxLength={2000} onChange={(e) => setSignature(e.target.value)} />
        </Field>
        <div className="border-t border-mist pt-5">
          <p className="text-sm font-semibold text-ink">{account.address}</p>
          <p className="mt-1 text-sm text-slate">Disconnecting removes your saved password and signature from this website. Your email stays in your mailbox.</p>
          <Button variant="outline" size="sm" className="mt-3" disabled={Boolean(busy)} onClick={() => run(() => api.delete('/mail/connection'), 'Mailbox disconnected')}>Disconnect mailbox</Button>
        </div>
      </div>
    </Modal>
  )
}
