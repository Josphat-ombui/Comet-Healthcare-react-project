import { Lock } from 'lucide-react'
import { useContent } from '../context/ContentContext.jsx'

export const recipientLabel = (recipient) => [recipient.name, recipient.title].filter(Boolean).join(', ')

/** Assures visitors their message is private, without naming who receives it. */
export default function PrivacyNote() {
  const text = useContent().site.contact.details.privacyNote
  if (!text) return null
  return (
    <p className="note-bar flex items-start gap-2.5 bg-primary-50 px-5 py-3 text-sm text-ink">
      <Lock size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
      <span>{text}</span>
    </p>
  )
}
