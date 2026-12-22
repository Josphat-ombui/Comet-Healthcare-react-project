import { useEffect, useRef, useState } from 'react'
import { CalendarDays, Mail, MessageCircle, Phone } from 'lucide-react'
import { contactHref, whatsappHref } from '../../lib/site.js'

/**
 * [ref, atTop]. On a phone a button in the corner would cover the first buttons
 * of the page, so it waits for the first scroll past the element with `ref`.
 */
export function useAtTop() {
  const ref = useRef(null)
  const [atTop, setAtTop] = useState(true)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setAtTop(entry.isIntersecting))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return [ref, atTop]
}

/** Every way to reach the company, without the ones that have no words or address. */
export const contactWays = (content, global) => [
  { icon: MessageCircle, label: content.whatsappLabel, to: whatsappHref(global.whatsapp) },
  { icon: Phone, label: content.callLabel, detail: global.phone, to: contactHref(global.phone) },
  { icon: Mail, label: content.emailLabel, detail: global.email, to: contactHref(global.email, 'mailto') },
  { icon: CalendarDays, label: content.link.label, to: content.link.to },
].filter((way) => way.label && way.to)
