import { useState } from 'react'
import { Reveal } from '../home/motion.jsx'
import Photo from '../ui/Photo.jsx'
import { IS_PREVIEW } from '../../lib/preview.js'
import PersonDetails from './PersonDetails.jsx'

// In the website editor, a click on a person opens that person's own form.
const editable = (person) => (IS_PREVIEW ? `profile.${person.slug}` : undefined)

/**
 * Portraits with name and job title. Choosing one opens the rest of the
 * profile in a popup. `quotes` are optional words by slug, shown in the popup.
 */
export default function People({ people, large = false, quotes = {}, className = '' }) {
  const [open, setOpen] = useState(null)
  const person = people.find((item) => item.slug === open)
  const columns = large ? (people.length % 3 ? 'sm:grid-cols-2' : 'sm:grid-cols-3') : `grid-cols-2 md:grid-cols-3 ${people.length % 3 || people.length % 4 === 0 ? 'lg:grid-cols-4' : ''}`

  return (
    <>
      <div className={`grid gap-x-4 gap-y-10 sm:gap-x-8 ${columns} ${className}`}>
        {people.map((item) => (
          <article key={item.slug} data-edit={editable(item)} className="group relative">
            <Reveal from="photo" className={`overflow-hidden bg-ice-dark ${large ? 'aspect-[3/2]' : 'aspect-[4/5]'}`}>
              <Photo src={item.image} alt="" sizes={large ? '(min-width: 640px) 600px, 100vw' : '(min-width: 1024px) 400px, 50vw'} style={{ objectPosition: item.focus }} className="h-full w-full object-cover" />
            </Reveal>
            <h3 className={`mt-4 font-semibold leading-snug ${large ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'}`}>
              {/* The button covers the whole portrait. */}
              <button type="button" aria-haspopup="dialog" onClick={() => setOpen(item.slug)} className="cursor-pointer text-left underline-offset-4 after:absolute after:inset-0 group-hover:text-primary group-hover:underline focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-primary">
                {item.name}
              </button>
            </h3>
            <p className="soft mt-1 text-[0.9375rem] leading-snug">{item.title}</p>
          </article>
        ))}
      </div>
      {person && (
        <div data-edit={editable(person)}>
          <PersonDetails person={person} quote={quotes[person.slug]} onClose={() => setOpen(null)} />
        </div>
      )}
    </>
  )
}
