// The building blocks of every public page: a wide grid, plain headings, thin rules instead of
// boxes, and photographs with their caption underneath. Sections differ by what they hold.
import { ArrowRight } from 'lucide-react'
import { toneOf } from '../../lib/drawings.js'
import ScienceArt, { hasDrawing, isLong } from '../art/ScienceArt.jsx'
import { Reveal } from '../home/motion.jsx'
import Photo from './Photo.jsx'
import { Link } from './SmartLink.jsx'
import StatValue from './StatValue.jsx'

export const wrap = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8'
export const h2Class = 'text-[1.75rem] font-semibold leading-[1.12] sm:text-4xl lg:text-[2.75rem]'

const TONES = {
  white: 'bg-white text-ink',
  tint: 'bg-ice text-ink',
  deep: 'on-dark bg-primary-deeper text-white',
  brand: 'on-dark bg-primary text-white',
}

/** One section of a page. `tone` is its background, as chosen in the website editor; `own` the one it was designed with. */
export function Block({ id, labelledBy, own = 'white', tone = own, className = 'py-16 sm:py-20 lg:py-28', children, ...rest }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`relative scroll-mt-32 overflow-clip ${TONES[toneOf(tone, own)]} ${className}`} {...rest}>
      {children}
    </section>
  )
}

/** A link in running pages: underlined, with an arrow that moves a little. */
export function TextLink({ cta, className = '' }) {
  if (!cta?.label) return null
  return (
    <Link cta={cta} className={`text-link tap ${className}`}>
      {cta.label} <ArrowRight size={17} aria-hidden="true" />
    </Link>
  )
}

/**
 * Heading of a section: its name in the margin with a small drawing of what the section is about
 * (`art`, see ScienceArt), and the title and words beside it, under one rule.
 */
export function Head({ id, eyebrow, title, highlight, lead, link, art, className = '', children }) {
  return (
    <Reveal className={`grid gap-x-8 gap-y-4 border-t border-current/20 pt-5 lg:grid-cols-12 ${className}`}>
      <div className="flex items-start justify-between gap-6 lg:col-span-3 lg:flex-col lg:pr-6 lg:pt-2">
        <p className="kicker soft text-[0.9375rem] font-medium">{eyebrow}</p>
        {hasDrawing(art) && !isLong(art) && <ScienceArt kind={art} className="art-margin" />}
      </div>
      <div className="lg:col-span-9">
        <h2 id={id} className={`max-w-4xl ${h2Class}`}>{title}{highlight ? ` ${highlight}` : ''}</h2>
        {lead && <p className="soft mt-5 max-w-2xl text-base leading-relaxed sm:text-lg">{lead}</p>}
        <TextLink cta={link} className="mr-8 mt-6" />
        {isLong(art) && <ScienceArt kind={art} band={art !== 'dissolution'} className="mt-10" />}
        {children}
      </div>
    </Reveal>
  )
}

/** Heading inside a column, beside a photo. */
export function ColumnHead({ id, eyebrow, title, highlight, lead, as: Tag = 'h2', className = '' }) {
  return (
    <div className={className}>
      {eyebrow && <p className="kicker soft mb-3 text-[0.9375rem] font-medium">{eyebrow}</p>}
      <Tag id={id} className={h2Class}>{title}{highlight ? ` ${highlight}` : ''}</Tag>
      {lead && <p className="mt-5 text-lg leading-relaxed sm:text-xl">{lead}</p>}
    </div>
  )
}

export function Paragraphs({ items, className = '' }) {
  return (
    <div className={`soft space-y-4 text-base leading-relaxed sm:text-[1.0625rem] ${className}`}>
      {items.map((text, i) => <p key={i}>{text}</p>)}
    </div>
  )
}

/** A wide drawing across the page, between the parts of a section. A small one keeps its own size. */
export function ArtBand({ kind, className = 'my-12 lg:my-16' }) {
  return <ScienceArt kind={kind} band={isLong(kind)} className={className} />
}

/** A photo that is uncovered as it comes into view, with its caption underneath. */
export function Figure({ src, alt = '', caption, focus, sizes = '100vw', ratio = 'aspect-[3/2]', className = '', eager }) {
  if (!src) return null
  return (
    <figure className={className}>
      <Reveal from="photo" className={`overflow-hidden bg-ice-dark ${ratio}`}>
        <Photo src={src} alt={alt} sizes={sizes} eager={eager} style={{ objectPosition: focus }} className="h-full w-full object-cover" />
      </Reveal>
      {caption && <figcaption className="soft mt-3 max-w-xl text-sm leading-snug">{caption}</figcaption>}
    </figure>
  )
}

/**
 * Items as lines of a list: name on the left, words beside it. With `to` the whole line is a link.
 * `narrow` is for a list inside a column; `numbered` only for steps that follow one another.
 */
export function Rows({ items, narrow = false, numbered = false, titleAs: Title = 'h3', className = '' }) {
  const List = numbered ? 'ol' : 'ul'
  const grid = narrow ? 'gap-y-1.5' : 'gap-x-8 gap-y-2 md:grid-cols-12'
  return (
    <List className={`divide-y divide-current/15 border-y border-current/15 ${className}`}>
      {items.map((item, i) => {
        const body = (
          <>
            <Title className={`flex gap-3 text-lg font-semibold leading-snug sm:text-xl ${narrow ? 'pr-9' : 'pr-9 md:col-span-5 md:pr-0'}`}>
              {numbered && <span className="min-w-6 tabular-nums text-primary in-[.on-dark]:text-azure">{i + 1}</span>}
              <span>{item.title}</span>
            </Title>
            {(item.desc || item.children) && (
              <div className={`soft leading-relaxed ${narrow ? '' : 'md:col-span-6'}`}>
                {item.desc && <p>{item.desc}</p>}
                {item.children}
              </div>
            )}
          </>
        )
        return (
          <li key={i}>
            <Reveal>
              {item.to ? (
                <Link to={item.to} className={`row-link group relative grid py-6 ${grid}`}>
                  {body}
                  <ArrowRight size={22} aria-hidden="true" className="absolute right-1 top-7" />
                </Link>
              ) : <div className={`grid py-6 ${grid}`}>{body}</div>}
            </Reveal>
          </li>
        )
      })}
    </List>
  )
}

/** Short points under one another. */
export function Points({ items, className = '' }) {
  if (!items?.length) return null
  return (
    <ul className={`points ${className}`}>
      {items.map((item, i) => <li key={i}>{item}</li>)}
    </ul>
  )
}

/** Figures with what they count. */
export function Facts({ items, className = 'grid-cols-2 lg:grid-cols-4', big = false }) {
  if (!items?.length) return null
  return (
    <dl className={`grid gap-x-8 gap-y-8 ${className}`}>
      {items.map((item, i) => (
        <div key={i} className="flex flex-col border-t border-current/20 pt-4">
          <dt className="order-2 mt-2">
            <span className="block font-semibold leading-snug">{item.label}</span>
            {item.detail && <span className="soft mt-1 block text-[0.9375rem] leading-snug">{item.detail}</span>}
          </dt>
          <dd className={`order-1 font-heading font-medium leading-none tracking-tight tabular-nums ${big ? 'text-6xl sm:text-7xl lg:text-[6.5rem]' : 'text-4xl sm:text-5xl'}`}>
            <StatValue value={item.value} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Text columns side by side, each under its own rule. */
export function Columns({ items, className = 'sm:grid-cols-2 lg:grid-cols-4', numbered = false }) {
  const List = numbered ? 'ol' : 'ul'
  return (
    <List className={`grid gap-x-8 gap-y-8 ${className}`}>
      {items.map((item, i) => (
        <li key={i}>
          <Reveal delay={(i % 4) * 0.06} className="h-full border-t-2 border-current pt-4">
            {numbered && <span className="mb-3 block font-heading text-3xl font-medium tabular-nums text-primary in-[.on-dark]:text-azure">{i + 1}</span>}
            <h3 className="text-lg font-semibold leading-snug sm:text-xl">{item.title}</h3>
            {item.desc && <p className="soft mt-2 leading-relaxed">{item.desc}</p>}
          </Reveal>
        </li>
      ))}
    </List>
  )
}
