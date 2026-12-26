import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink, PenLine } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import Photo from '../../components/ui/Photo.jsx'
import { useContent } from '../../context/ContentContext.jsx'
import { prettyDate } from '../../lib/dates.js'

function Waiting({ count, one, many, none, action, onClick }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-mist py-4">
      <p className={`text-lg ${count ? 'font-semibold text-ink' : 'text-slate'}`}>{count ? `${count} ${count === 1 ? one : many}` : none}</p>
      <button type="button" onClick={onClick} className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline">{action} <ArrowRight size={16} aria-hidden="true" /></button>
    </li>
  )
}

/** The first screen for administrators: the website, what waits for them, and the coming days. */
export default function AdminOverview({ user, stats, onPick }) {
  const { home } = useContent().site
  const photo = home.hero.slides?.[0]
  const { appointmentsByStatus: bookings, inquiriesByStatus: messages, totals, upcoming } = stats
  const numbers = [
    ['Bookings so far', totals.appointments],
    ['Confirmed', bookings.CONFIRMED || 0],
    ['People who can be booked', totals.providers],
    ['Accounts', totals.users],
  ]
  return (
    <>
      <h1 className="text-[2rem] font-semibold leading-tight text-ink sm:text-5xl">Hello {user.firstName}</h1>

      <section aria-labelledby="website-title" className="mt-8 grid bg-ice md:grid-cols-2">
        <div className="min-h-44 bg-ice-dark md:min-h-72">{photo?.image && <Photo src={photo.image} alt="" eager sizes="(min-width: 768px) 560px, 100vw" style={{ objectPosition: photo.focus }} className="h-44 w-full object-cover md:h-full" />}</div>
        <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-10">
          <h2 id="website-title" className="text-2xl font-semibold leading-tight text-ink sm:text-3xl">Your website</h2>
          <p className="mt-3 leading-relaxed text-slate">Change words, photos, colours, forms, people and medicines on any page. Visitors see it when you press Publish.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button to="/portal/admin/website" size="lg"><PenLine size={17} aria-hidden="true" /> Edit your website</Button>
            <Button href="/" target="_blank" rel="noopener noreferrer" variant="outline" size="lg">See it <ExternalLink size={16} aria-hidden="true" /></Button>
          </div>
        </div>
      </section>

      <div className="mt-12 grid gap-x-12 gap-y-12 lg:grid-cols-2">
        <section aria-labelledby="waiting-title">
          <h2 id="waiting-title" className="text-2xl font-semibold text-ink">Waiting for an answer</h2>
          <ul className="mt-4 border-t border-ink/20">
            <Waiting count={messages.NEW || 0} one="new message" many="new messages" none="No new messages" action="Messages" onClick={() => onPick('inquiries')} />
            <Waiting count={bookings.SCHEDULED || 0} one="booking to confirm" many="bookings to confirm" none="No bookings to confirm" action="Bookings" onClick={() => onPick('appointments')} />
          </ul>
        </section>

        <section aria-labelledby="next-title">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6">
            <h2 id="next-title" className="text-2xl font-semibold text-ink">Next consultations</h2>
            <Link to="/book" className="tap font-semibold text-primary underline-offset-4 hover:underline">Book for a client</Link>
          </div>
          {upcoming.length === 0 ? <p className="mt-4 border-t border-ink/20 py-4 text-slate">Nothing booked yet.</p> : (
            <ul className="mt-4 border-t border-ink/20">
              {upcoming.map((item) => (
                <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-mist py-3.5">
                  <span className="font-semibold text-ink">{item.patientName} <span className="font-normal text-slate">{item.code}</span></span>
                  <span className="text-slate">{prettyDate(item.date)}, {item.startTime}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
        {numbers.map(([name, value]) => (
          <div key={name} className="flex flex-col border-t border-ink/20 pt-3">
            <dt className="order-2 mt-1 text-[0.9375rem] leading-snug text-slate">{name}</dt>
            <dd className="order-1 text-3xl font-semibold tabular-nums text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
