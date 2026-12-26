import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from '../ui/SmartLink.jsx'
import { useReducedMotion } from '../../lib/useReducedMotion.js'
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, ShieldCheck } from 'lucide-react'
import Button from '../ui/Button.jsx'
import Photo from '../ui/Photo.jsx'
import { gallerySlide } from '../../lib/media.js'
import SceneArt from '../SceneArt.jsx'
import { Stagger, StaggerItem } from './motion.jsx'

// The bar over the photo (--animate-turn) runs for the same time.
const SLIDE_TIME = 6500

const controlClass = 'flex h-11 w-11 items-center justify-center rounded-full bg-white/92 text-primary shadow-card backdrop-blur-sm transition-colors hover:bg-primary hover:text-white'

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
      {/* Slideshow: only the current slide and its neighbour are mounted, so a
          phone never downloads the whole set up front. */}
      <div className="relative h-[46svh] min-h-72 overflow-hidden low:min-h-52 bg-primary-deeper sm:h-[56svh] lg:h-[72svh] lg:max-h-[46rem] lg:rounded-b-[3rem]">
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
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${active ? 'opacity-100 motion-safe:animate-drift' : 'opacity-0'} ${paused ? '[animation-play-state:paused]' : ''}`}
            />
          )
        })}

        {count > 1 && (
          <div className="absolute right-4 top-4 z-10 flex gap-2 sm:right-6 sm:top-6">
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={controlClass}>
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            {!reduce && (
              <button type="button" onClick={() => setPaused((v) => !v)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} className={controlClass}>
                {paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}
              </button>
            )}
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className={controlClass}>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
        )}
        {playing && (
          <div key={current} className="absolute inset-x-0 top-0 h-1 origin-left animate-turn bg-azure" aria-hidden="true" />
        )}
      </div>

      {/* Panel overlapping the lower edge of the photo */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="-mt-16 grid gap-4 sm:-mt-24 lg:-mt-52 lg:grid-cols-12 lg:gap-5">
          <div className="relative rounded-3xl bg-primary-deeper glow-deep p-6 text-white shadow-pop sm:p-10 lg:col-span-8 lg:p-14">
            <SceneArt dark scene="comet" className="absolute -right-3 -top-14 w-28 sm:-right-6 sm:-top-20 sm:w-44 lg:-top-24 lg:w-56" />
            <div className="intro relative">
            <p className="pr-20 text-sm font-semibold text-azure sm:pr-32">{content.badge}</p>
            <h1 id="home-hero-title" className="mt-4 text-3xl font-medium leading-[1.12] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {content.title} {content.highlight}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">{content.sub}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link cta={content.primary} className="sheen btn btn-lg btn-on-deep">
                {content.primary.label} <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Button cta={content.secondary} variant="outlineLight" size="lg">
                {content.secondary.label}
              </Button>
            </div>
            </div>
          </div>

          <div className="flex flex-col overflow-hidden rounded-3xl bg-highlight shadow-card lg:col-span-4 lg:mt-24">
            <Photo
              src={content.image}
              alt={content.imageAlt}
              sizes="(min-width: 1024px) 420px, 100vw"
              className="hidden min-h-0 w-full flex-1 basis-0 object-cover lg:block"
            />
            <div className="flex flex-col gap-1 p-5 sm:flex-row sm:gap-8 sm:px-10 lg:flex-col lg:gap-1 lg:p-7">
              {content.links.map((link, i) => (
                <Link key={i} cta={link} className="group inline-flex min-h-11 items-center justify-between gap-3 text-[0.9375rem] font-semibold text-primary-deeper hover:text-primary">
                  {link.label}
                  <ArrowRight size={17} aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        <Stagger as="ul" className="grid grid-cols-2 gap-x-6 gap-y-4 border-b border-mist py-7 sm:flex sm:flex-wrap sm:gap-x-10">
          {content.badges.map((label, i) => (
            <StaggerItem as="li" key={`${label}-${i}`} className="flex items-center gap-2 text-sm font-semibold text-ink">
              <ShieldCheck size={18} className="shrink-0 text-primary" aria-hidden="true" /> <span>{label}</span>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
