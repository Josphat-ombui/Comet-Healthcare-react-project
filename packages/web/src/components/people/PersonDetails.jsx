import { useEffect, useRef } from 'react'
import { CalendarDays, Mail } from 'lucide-react'
import { useContent } from '../../context/ContentContext.jsx'
import { ROUTES } from '../../lib/navigation.js'
import Button from '../ui/Button.jsx'
import Photo from '../ui/Photo.jsx'
import Popup from '../ui/Popup.jsx'

/** The full profile of one person, opened from their card. */
export default function PersonDetails({ person, quote, onClose }) {
  const { profilePage } = useContent().site.experts
  const heading = useRef(null)

  // Start at the name: the first button is at the end, which would scroll a small screen down.
  useEffect(() => heading.current.focus({ preventScroll: true }), [])

  return (
    <Popup onClose={onClose} labelledBy="person-title" className="max-w-4xl">
      <div className="grid sm:grid-cols-[2fr_3fr] low:grid-cols-[2fr_3fr]">
        <div className="h-64 bg-primary-50 sm:h-auto sm:min-h-96 low:h-auto low:min-h-full">
          <Photo src={person.image} alt={`Portrait of ${person.name}`} eager sizes="(min-width: 640px) 360px, 100vw" style={{ objectPosition: person.focus }} className="h-full w-full object-cover" />
        </div>
        <div className="p-6 sm:p-8 sm:pt-14 low:pt-12">
          <h2 id="person-title" ref={heading} tabIndex={-1} className="font-heading text-2xl font-semibold leading-tight text-ink outline-none">{person.name}</h2>
          <p className="mt-1.5 font-semibold text-primary">{person.title}</p>
          {person.specialty && <p className="mt-3 text-sm text-slate">{person.specialty}</p>}
          <div className="mt-5 space-y-3 border-t border-mist pt-5 leading-relaxed text-slate">
            {[person.bio, person.bioMore].filter(Boolean).map((text) => <p key={text}>{text}</p>)}
          </div>
          {quote && <blockquote className="mt-5 border-l-4 border-primary pl-4 italic leading-relaxed text-ink">“{quote}”</blockquote>}
          <div className="mt-6 flex flex-col gap-3 lg:flex-row">
            <Button to={`/book/${person.slug}`}>
              <CalendarDays size={16} aria-hidden="true" /> {profilePage.bookLabel}
            </Button>
            <Button to={`${ROUTES.contact}?to=${person.slug}#message`} variant="outline">
              <Mail size={15} aria-hidden="true" /> {profilePage.messageLabel}
            </Button>
          </div>
        </div>
      </div>
    </Popup>
  )
}
