import ScienceArt from '../ScienceArt.jsx'
import { Link } from '../ui/SmartLink.jsx'
import { ArrowUpRight } from 'lucide-react'
import { Icon } from '../../lib/icons.jsx'
import SceneArt from '../SceneArt.jsx'
import { sceneFor } from '../../lib/scenes.js'
import { Reveal, Stagger, StaggerItem } from './motion.jsx'

// The three card colours repeat when more cards are added.
const THEME_ORDER = ['deep', 'light', 'plain']

const THEMES = {
  deep: 'bg-blue-deep glow-deep text-white border-primary-deeper',
  light: 'bg-highlight text-ink border-primary/15 shadow-card',
  plain: 'bg-white text-ink border-mist shadow-card',
}

export default function QuickLinks({ content }) {
  return (
    <section id="next-steps" className="isolate overflow-clip relative border-b border-mist/80 bg-white py-16 lg:py-20" aria-labelledby="next-steps-title">
      <ScienceArt kind="lattice" at="bottom-left" />
      <div className="absolute inset-0 bg-blue-field opacity-70" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-9 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow-line">{content.eyebrow}</span>
            <h2 id="next-steps-title" className="mt-4 font-heading text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-3xl">
              {content.title} <span className="text-gradient-blue">{content.highlight}</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate sm:text-right">
            {content.lead}
          </p>
        </Reveal>

        <Stagger from="flip" className="grid gap-5 md:grid-cols-3" stagger={0.1}>
          {content.items.map(({ icon, eyebrow, title, desc, to }, i) => {
            const theme = THEME_ORDER[i % THEME_ORDER.length]
            return (
            <StaggerItem key={i} className="h-full">
              <Link
                to={to}
                className={`lift lift-line group relative flex h-full flex-col overflow-hidden rounded-3xl border p-6 transition-all duration-300 hover:shadow-card-hover sm:p-7 ${THEMES[theme]}`}
              >
                <span className="relative flex items-start justify-between gap-4">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                    theme === 'deep' ? 'bg-white/15 text-white ring-1 ring-white/25' : 'bg-primary-50 text-primary'
                  }`}>
                    <Icon name={icon} size={22} aria-hidden="true" />
                  </span>
                  <span className={`font-heading text-xs font-bold ${
                    theme === 'deep' ? 'text-white/90' : 'text-primary-dark'
                  }`}>
                    {eyebrow}
                  </span>
                </span>

                <span className="relative mt-7 block font-heading text-xl font-semibold tracking-tight sm:text-2xl">
                  {title}
                </span>
                <span className={`relative mt-2 block flex-1 text-sm leading-relaxed ${
                  theme === 'deep' ? 'text-white/75' : 'text-slate'
                }`}>
                  {desc}
                </span>
                <span className={`relative mt-4 flex items-end justify-between gap-2 text-sm font-bold ${
                  theme === 'deep' ? 'text-white' : 'text-primary'
                }`}>
                  <span className="inline-flex items-center gap-2 pb-1 whitespace-nowrap">
                    {content.linkLabel}
                    <ArrowUpRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                  <SceneArt scene={sceneFor(to)} className="-mb-2 -mr-1 w-36 shrink-0 transition-transform duration-500 ease-spring group-hover:scale-108 sm:w-40 md:w-28 lg:w-40" />
                </span>
              </Link>
            </StaggerItem>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}
