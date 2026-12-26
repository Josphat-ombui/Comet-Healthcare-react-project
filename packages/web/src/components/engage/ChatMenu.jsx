import { ArrowRight } from 'lucide-react'
import { Link } from '../ui/SmartLink.jsx'

const MOST = 4 // Services shown; the rest are one click away.

function Group({ title, children }) {
  return (
    <section className="grid gap-2">
      {title && <h3 className="text-sm font-semibold text-ink">{title}</h3>}
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  )
}

const Choice = ({ onClick, children }) => <button type="button" onClick={onClick} className="btn btn-secondary px-3.5 text-left">{children}</button>

/** What the assistant can help with. Medicines are left out for someone who does not feel well. */
export default function ChatMenu({ content, services, gentle, messageLabel, bookLink, onAsk, onMessage, onLink }) {
  const medicines = gentle ? [] : content.products.filter(({ label }) => label)
  return (
    <div className="mt-1 grid w-full gap-4">
      <Group title={content.servicesTitle}>
        {services.filter(({ title }) => title).slice(0, MOST).map(({ title }) => <Choice key={title} onClick={() => onAsk(title)}>{title}</Choice>)}
        {content.allServicesLabel && <Link to="/services" onClick={onLink} className="btn btn-secondary px-3.5">{content.allServicesLabel} <ArrowRight size={15} aria-hidden="true" /></Link>}
      </Group>
      {medicines.length > 0 && (
        <Group title={content.productsTitle}>
          {medicines.map(({ label }) => <Choice key={label} onClick={() => onAsk(`What is ${label}?`)}>{label}</Choice>)}
        </Group>
      )}
      <Group title={content.contactTitle}>
        <button type="button" onClick={onMessage} className="btn btn-primary px-3.5">{messageLabel || 'Send a message'}</button>
        {bookLink.label && bookLink.to && <Link to={bookLink.to} onClick={onLink} className="btn btn-secondary px-3.5">{bookLink.label} <ArrowRight size={15} aria-hidden="true" /></Link>}
      </Group>
    </div>
  )
}
