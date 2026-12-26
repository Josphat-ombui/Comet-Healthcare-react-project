import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { useReducedMotion } from '../../lib/useReducedMotion.js'
import { gallerySlide } from '../../lib/media.js'
import ScienceArt from '../art/ScienceArt.jsx'
import Button from '../ui/Button.jsx'
import { TextLink, wrap } from '../ui/Layout.jsx'
import Photo from '../ui/Photo.jsx'

const SLIDE_TIME = 6500
const controlClass = 'flex h-11 w-11 cursor-pointer items-center justify-center text-ink transition-colors hover:text-primary'

export default function Hero({ content }) {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const slides = useMemo(
    () => content.slides.filter((slide) => slide.image).map((slide) => gallerySlide(slide)),
    [content.slides]
  )
  const count = slides.length
  const current = count ? index % count : 0
  const playing = !paused && !reduce && count > 1

  const go = useCallback((dir) => {
    setIndex((i) => (i + dir + count) % count)
  }, [count])

  useEffect(() => {
    if (!playing) return undefined
    const id = setInterval(() => go(1), SLIDE_TIME)
    return () => clearInterval(id)
  }, [playing, go, current])

  return (
    <section className="bg-white" aria-labelledby="home-hero-title">
      <div className={`${wrap} intro pb-8 pt-8 sm:pt-12 lg:pb-12 lg:pt-14`}>
        <p className="font-medium text-slate">{content.badge}</p>
        <div className="mt-4 grid items-center gap-x-8 lg:mt-5 lg:grid-cols-12">
          <h1 id="home-hero-title" className="text-[2.375rem] font-semibold leading-[1.02] sm:text-6xl lg:col-span-9 lg:text-[4.25rem] xl:text-[4.75rem]">
            {content.title} <span className="text-primary">{content.highlight}</span>
          </h1>
          <ScienceArt kind="paracetamol" className="hidden lg:col-span-3 lg:block" />
        </div>
        <div className="mt-6 grid items-end gap-x-8 gap-y-6 lg:mt-8 lg:grid-cols-12">
          <p className="max-w-2xl text-lg leading-relaxed text-slate lg:col-span-7">{content.sub}</p>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <Button cta={content.primary} size="lg">{content.primary.label}</Button>
            <Button cta={content.secondary} variant="outline" size="lg">{content.secondary.label}</Button>
          </div>
        </div>
      </div>

      <div className="grid gap-1.5 lg:grid-cols-[2fr_1fr]">
        {/* Only the current photo and its neighbours are mounted, so a phone never downloads the whole set. */}
        <div className="relative h-[52svh] min-h-64 overflow-hidden bg-ice-dark sm:h-[60svh] lg:h-[min(44rem,74svh)] low:h-[86svh]">
          {slides.map((slide, i) => {
            const active = i === current
            if (!active && i !== (current + 1) % count && i !== (current - 1 + count) % count) return null
            return (
              <img
                key={`${slide.id}-${i}`}
                src={slide.src}
                srcSet={slide.srcSet || undefined}
                sizes={slide.sizes}
                alt={active ? slide.alt : ''}
                aria-hidden={!active}
                loading={active ? 'eager' : 'lazy'}
                fetchPriority={active ? 'high' : 'low'}
                decoding="async"
                style={{ objectPosition: slide.position }}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${active ? 'opacity-100' : 'opacity-0'}`}
              />
            )
          })}
        </div>
        <Photo src={content.image} alt={content.imageAlt} sizes="(min-width: 1024px) 33vw, 100vw" className="hidden h-[min(44rem,74svh)] w-full object-cover lg:block" />
      </div>

      <div className={`${wrap} flex flex-col gap-x-8 gap-y-3 border-b border-mist py-3 lg:flex-row lg:items-center lg:justify-between`}>
        {count > 1 && (
          <div className="flex items-center gap-4 text-[0.9375rem] text-slate">
            <div className="-ml-3 flex shrink-0">
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={controlClass}>
                <ChevronLeft size={21} aria-hidden="true" />
              </button>
              {!reduce && (
                <button type="button" onClick={() => setPaused((v) => !v)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} className={controlClass}>
                  {paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}
                </button>
              )}
              <button type="button" onClick={() => go(1)} aria-label="Next photo" className={controlClass}>
                <ChevronRight size={21} aria-hidden="true" />
              </button>
            </div>
            <p className="leading-snug"><span className="tabular-nums">{current + 1} of {count}</span><span aria-hidden="true">: {slides[current].alt}</span></p>
          </div>
        )}
        <div className="flex flex-wrap gap-x-8 gap-y-3 pb-2 lg:pb-0">
          {content.links.map((link, i) => <TextLink key={i} cta={link} />)}
        </div>
      </div>
      {content.badges.length > 0 && (
        <ul className={`${wrap} flex flex-wrap gap-x-8 gap-y-1 py-4 text-[0.9375rem] text-slate`}>
          {content.badges.map((label, i) => <li key={`${label}-${i}`}>{label}</li>)}
        </ul>
      )}
    </section>
  )
}
