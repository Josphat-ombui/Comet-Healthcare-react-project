import ScienceArt from './ScienceArt.jsx'
import SceneArt from './SceneArt.jsx'
import { Link } from './ui/SmartLink.jsx'
import { ArrowRight, CalendarDays, ShieldCheck } from 'lucide-react'
import { useContent } from '../context/ContentContext.jsx'
import Photo from './ui/Photo.jsx'
import { Reveal, Stagger, StaggerItem } from './home/motion.jsx'

// The shared band at the end of the homepage and inner pages. It is edited once,
// on the Home page.
export default function CTASection() {
  const { site } = useContent()
  const cta = site.home.finalCta

  return (
    <section className="overflow-clip relative isolate bg-primary-deeper glow-deep dots text-white" aria-labelledby="cta-title">
      <ScienceArt kind="lattice" at="top-left" dark quiet />
      <div className="lg:grid lg:min-h-[30rem] lg:grid-cols-2">
        <div className="relative lg:order-2">
        <Reveal from="photo" className="depth relative h-56 overflow-hidden rounded-b-[2.5rem] sm:h-80 lg:h-full lg:rounded-b-none lg:rounded-l-[4rem]">
          <Photo
            src={cta.image}
            alt=""
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </Reveal>
        </div>
        <Reveal from="left" className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:mr-0 lg:max-w-[40rem] lg:self-center lg:px-8 lg:pr-16">
          <SceneArt dark scene="comet" className="absolute -top-1 right-2 w-28 sm:right-6 sm:w-40 lg:-right-2 lg:top-0 lg:w-52" />
          {cta.badge && <p className="text-sm font-semibold text-azure">{cta.badge}</p>}
          <h2 id="cta-title" className="mt-3 text-3xl font-semibold leading-tight text-balance sm:text-4xl">
            {cta.title} {cta.highlight}
          </h2>
          <p className="mt-5 max-w-xl leading-relaxed text-white/85 sm:text-lg">{cta.lead}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link cta={cta.primary} className="sheen sheen-once btn btn-lg btn-on-deep">
              <CalendarDays size={17} aria-hidden="true" /> {cta.primary.label}
            </Link>
            <Link cta={cta.secondary} className="btn btn-lg btn-outline-light">
              {cta.secondary.label}
            </Link>
          </div>
          <Link cta={cta.tertiary} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white underline-offset-4 hover:underline">
            {cta.tertiary.label} <ArrowRight size={15} aria-hidden="true" />
          </Link>
          {cta.assurances.length > 0 && (
            <Stagger as="ul" delay={0.3} className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/20 pt-6 text-sm text-white/85">
              {cta.assurances.map((item) => (
                <StaggerItem as="li" key={item} className="inline-flex items-center gap-2">
                  <ShieldCheck size={16} className="text-azure" aria-hidden="true" /> {item}
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </Reveal>
      </div>
    </section>
  )
}
