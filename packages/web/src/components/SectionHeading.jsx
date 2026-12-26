export default function SectionHeading({ id, eyebrow, title, lead, center = false, className = '' }) {
  return (
    <div className={`max-w-3xl ${center ? 'mx-auto text-center' : ''} ${className}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 id={id} className="mt-3 text-3xl font-semibold leading-tight text-ink tracking-tight text-balance sm:text-4xl">{title}</h2>
      {lead && <p className="mt-4 text-base leading-relaxed text-slate sm:text-lg">{lead}</p>}
    </div>
  )
}
