import { Lock } from 'lucide-react'

export const recipientLabel = (recipient) => [recipient.name, recipient.title].filter(Boolean).join(', ')

/** Says who will receive what is being written, before it is sent. */
export default function RecipientNote({ recipient, loading = false }) {
  return (
    <p className="flex items-start gap-2.5 border-l-4 border-azure bg-primary-50 px-4 py-3 text-sm text-ink" aria-live="polite">
      <Lock size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
      {recipient ? (
        <span>Only <strong>{recipientLabel(recipient)}</strong> will receive this.</span>
      ) : (
        <span>{loading ? 'Checking who will receive this…' : 'Your message goes to one person. We’ll show you who as soon as it’s sent.'}</span>
      )}
    </p>
  )
}
