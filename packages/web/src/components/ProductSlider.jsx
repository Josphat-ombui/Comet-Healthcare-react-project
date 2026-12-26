// ProductSlider — large preview + filmstrip thumbnails for the products page.
// Handles up to 30 photos with arrow & drag navigation, keyboard support and
// a "n / total" counter so visitors can browse the whole range quickly.

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Photo from './ui/Photo.jsx'

export default function ProductSlider({ items, browseTitle = [] }) {
  const [active, setActive] = useState(0)
  const [thumbPos, setThumbPos] = useState(0)
  const stripRef = useRef(null)

  const count = items.length
  const go = useCallback((dir) => {
    setActive((i) => (i + dir + count) % count)
  }, [count])

  const scrollThumbs = (dir) => setThumbPos((p) => p + dir * 168)

  useEffect(() => {
    const strip = stripRef.current
    if (strip && typeof strip.scrollTo === 'function') strip.scrollTo({ left: thumbPos, behavior: 'smooth' })
  }, [thumbPos, active])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'ArrowRight') go(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  if (count === 0) return null
  const current = items[active % count]

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start" role="region" aria-label="Product photo gallery">
      {/* Main preview */}
      <div className="min-w-0 lg:col-span-7">
        <div className="overflow-hidden rounded-3xl border border-mist bg-white shadow-card">
          <div className="aspect-[3/2]">
            <Photo
              src={current.image}
              alt={current.alt || ''}
              sizes="(min-width: 1024px) 700px, 100vw"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="flex items-stretch justify-between bg-primary-deeper text-white">
            <p className="min-w-0 self-center px-4 py-3 text-sm font-semibold sm:px-5 sm:text-base" aria-live="polite">
              {current.alt}
              <span className="ml-3 font-normal text-white/75">{(active % count) + 1} / {count}</span>
            </p>
            <div className="flex shrink-0">
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="flex w-12 cursor-pointer items-center justify-center transition-colors hover:bg-white/15">
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next photo" className="flex w-12 cursor-pointer items-center justify-center transition-colors hover:bg-white/15">
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Thumbnail filmstrip */}
      <div className="min-w-0 lg:col-span-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-ink font-heading">{browseTitle}</h3>
          <div className="flex items-center gap-2 lg:hidden">
            <button type="button" onClick={() => scrollThumbs(-1)} aria-label="Scroll thumbs back" className="w-11 h-11 rounded-full border border-mist flex items-center justify-center text-slate hover:border-primary hover:text-primary transition-colors cursor-pointer">
              <ChevronLeft size={15} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => scrollThumbs(1)} aria-label="Scroll thumbs forward" className="w-11 h-11 rounded-full border border-mist flex items-center justify-center text-slate hover:border-primary hover:text-primary transition-colors cursor-pointer">
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div
          ref={stripRef}
          className="scrollbar-none flex snap-x gap-3 overflow-x-auto pb-2 lg:grid lg:max-h-[25rem] lg:grid-cols-4 lg:overflow-y-auto"
          role="group"
          aria-label="Thumbnails"
        >
          {items.map((t, i) => (
            <button
              key={`${t.image}-${i}`}
              type="button"
              aria-label={t.alt || `Photo ${i + 1}`}
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className={`snap-start shrink-0 w-24 h-20 lg:w-auto rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                i === active ? 'border-primary scale-[1.02]' : 'border-transparent hover:border-primary/40'
              }`}
            >
              <Photo src={t.image} sizes="140px" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
        <p className="mt-3 hidden text-sm text-slate lg:block">Choose a photo, or press
          <kbd className="ml-1 px-1.5 py-0.5 rounded bg-cream border border-mist text-xs font-mono">←</kbd>
          <kbd className="ml-1 px-1.5 py-0.5 rounded bg-cream border border-mist text-xs font-mono">→</kbd>
          to move through all {count} photos.
        </p>
      </div>
    </div>
  )
}