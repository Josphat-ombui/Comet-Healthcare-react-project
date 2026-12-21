import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, ShieldCheck } from 'lucide-react'
import Button from '../ui/Button.jsx'
import Photo from '../ui/Photo.jsx'
import { HERO_IMAGES } from './data.js'
import { useMedia } from '../../context/ContentContext.jsx'
import { gallerySlide, photoSrc } from '../../lib/media.js'

const DEFAULT_CTAS = {
  primary: { label: 'Book a Consultation', to: '/book' },
  secondary: { label: 'Explore our services', to: '/services' },
  tertiary: { label: 'Meet our experts', to: '/experts' },
  portfolio: { label: 'Browse the product portfolio', to: '/products' },
}

const controlClass = 'flex h-11 w-11 items-center justify-center bg-white text-primary transition-colors hover:bg-primary hover:text-white'

export default function Hero({ content = {} }) {
  const media = useMedia()
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  // Content Studio owns the slideshow. The static, curated list is only used
  // while the CMS is loading or when an admin clears the slides array.
  const slides = useMemo(
    () => (content.slides?.length ? content.slides.map((slide) => gallerySlide(slide)) : HERO_IMAGES),
    [content.slides]
  )
  const count = slides.length
  const current = index % count
  const playing = !paused && !reduce && count > 1

  const go = useCallback((dir) => {
    setIndex((i) => (i + dir + count) % count)
  }, [count])

  useEffect(() => {
    if (!playing) return undefined
    const id = setInterval(() => go(1), 6500)
    return () => clearInterval(id)
  }, [playing, go])

  const badge = content.badge || '20+ years of GMP manufacturing · Kenya & East Africa'
  const sub = content.sub || 'From formulation and scale-up to registration and quality assurance, Comet gives you direct access to the seniors who manufacture, test and qualify medicines across East Africa.'
  const title = content.title || 'Expert guidance for the journey from'
  const highlight = (content.highlight || 'molecule to market').replace(/[.!?]+$/, '')
  const badges = content.badges?.length
    ? content.badges
    : ['GMP Certified', 'PPB Registered', '100% Batch Tested', 'East Africa']
  const ctas = { ...DEFAULT_CTAS, ...(content.ctas || {}) }

  return (
    <section className="bg-white" aria-labelledby="home-hero-title">
      {/* Slideshow: only the current slide and its neighbour are mounted, so a
          phone never downloads the whole set up front. */}
      <div className="relative h-[46svh] min-h-72 overflow-hidden bg-primary-deeper sm:h-[56svh] lg:h-[72svh] lg:max-h-[46rem]">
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

        {count > 1 && (
          <div className="absolute right-0 top-0 z-10 flex divide-x divide-mist">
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
      </div>

      {/* Panel overlapping the lower edge of the photo */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="-mt-16 grid sm:-mt-24 lg:-mt-52 lg:grid-cols-12">
          <div className="bg-primary-deeper p-6 text-white sm:p-10 lg:col-span-8 lg:p-14">
            <p className="text-sm font-semibold text-azure">{badge}</p>
            <h1 id="home-hero-title" className="mt-4 text-3xl font-medium leading-[1.12] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {title} {highlight}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">{sub}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to={ctas.primary?.to || '/book'} className="btn btn-lg bg-white text-primary-deeper hover:bg-primary-100">
                {ctas.primary?.label || 'Book a Consultation'} <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Button to={ctas.secondary?.to || '/services'} variant="outlineLight" size="lg">
                {ctas.secondary?.label || 'Explore our services'}
              </Button>
            </div>
          </div>

          <div className="flex flex-col bg-primary-100 lg:col-span-4 lg:mt-24">
            <Photo
              src={photoSrc(media, 'site.lab')}
              alt="Scientists and analytical equipment in the Comet Healthcare quality control laboratory"
              sizes="(min-width: 1024px) 420px, 100vw"
              className="hidden min-h-0 w-full flex-1 basis-0 object-cover lg:block"
            />
            <div className="flex flex-col gap-1 p-5 sm:flex-row sm:gap-8 sm:px-10 lg:flex-col lg:gap-1 lg:p-7">
              {[ctas.tertiary, ctas.portfolio].map((cta) => cta?.to && (
                <Link key={cta.to} to={cta.to} className="group inline-flex min-h-11 items-center justify-between gap-3 text-[15px] font-semibold text-primary-deeper hover:text-primary">
                  {cta.label}
                  <ArrowRight size={17} aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-x-6 gap-y-4 border-b border-mist py-7 sm:flex sm:flex-wrap sm:gap-x-10">
          {badges.map((label, i) => (
            <li key={`${label}-${i}`} className="flex items-center gap-2 text-sm font-semibold text-ink">
              <ShieldCheck size={18} className="shrink-0 text-primary" aria-hidden="true" /> <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
