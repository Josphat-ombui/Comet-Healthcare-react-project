/** Build a tel:/mailto: href from an admin-editable contact string. */
export function contactHref(value, kind = 'tel') {
  const raw = String(value || '').trim()
  if (kind === 'mailto') return `mailto:${raw}`
  return `tel:${raw.replace(/[^\d+]/g, '')}`
}

/** WhatsApp chat link for a phone number, or an empty string without one. */
export function whatsappHref(number) {
  const digits = String(number || '').replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}` : ''
}
