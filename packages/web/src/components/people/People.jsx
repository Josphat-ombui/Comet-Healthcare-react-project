import { useState } from 'react'
import { Stagger, StaggerItem } from '../home/motion.jsx'
import Photo from '../ui/Photo.jsx'
import { IS_PREVIEW } from '../../lib/preview.js'
import PersonDetails from './PersonDetails.jsx'

// In the website editor, a click on a person opens that person's own form.
const editable = (person) => (IS_PREVIEW ? `profile.${person.slug}` : undefined)

/**
 * Cards with a photo, name and job title. Choosing one opens the rest of the
 * profile in a popup. `quotes` are optional words by slug, shown in the popup.
 */
export default function People({ people, large = false, quotes = {}, className = '' }) {
  const [open, setOpen] = useState(null)
  const person = people.find((item) => item.slug === open)

  return (
    <>
      <Stagger from="hex" className={`people ${large ? 'people-large' : ''} ${large && people.length % 3 ? 'people-pairs' : ''} ${className}`} stagger={0.08}>
        {people.map((item) => (
          <StaggerItem key={item.slug} className="grid">
            <article data-edit={editable(item)} className="lift lift-line group relative flex flex-col overflow-hidden rounded-2xl border border-mist bg-white transition-shadow duration-300 focus-within:shadow-card-hover hover:shadow-card-hover">
              <div className={`${large ? 'aspect-[3/2]' : 'aspect-square'} overflow-hidden bg-primary-50`}>
                <Photo src={item.image} alt="" sizes={large ? '(min-width: 640px) 560px, 100vw' : '(min-width: 640px) 400px, 50vw'} style={{ objectPosition: item.focus }} className="h-full w-full object-cover transition-transform duration-700 ease-out-strong group-hover:scale-105" />
              </div>
              <div className={`flex flex-1 flex-col items-center text-center ${large ? 'px-5 py-7' : 'px-3 py-5 sm:px-5 sm:py-7'}`}>
                <h3 className={`font-heading font-semibold leading-snug text-ink ${large ? 'text-xl' : 'text-base sm:text-lg'}`}>
                  {/* The button covers the whole card. */}
                  <button type="button" aria-haspopup="dialog" onClick={() => setOpen(item.slug)} className="cursor-pointer transition-colors after:absolute after:inset-0 group-hover:text-primary focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-primary">
                    {item.name}
                  </button>
                </h3>
                <p className="mt-1.5 text-sm leading-snug text-slate">{item.title}</p>
              </div>
            </article>
          </StaggerItem>
        ))}
      </Stagger>
      {person && (
        <div data-edit={editable(person)}>
          <PersonDetails person={person} quote={quotes[person.slug]} onClose={() => setOpen(null)} />
        </div>
      )}
    </>
  )
}
