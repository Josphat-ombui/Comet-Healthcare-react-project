import ScienceArt from './art/ScienceArt.jsx'
import Photo from './ui/Photo.jsx'
import { Link } from './ui/SmartLink.jsx'
import { Reveal } from './home/motion.jsx'
import { Block, h2Class, TextLink } from './ui/Layout.jsx'

/** The end of a page: one question, what to press, and a photo that runs to the edge of the window. */
export default function ClosingBand({ id, titleId, eyebrow, title, body, image, primary, secondary, tertiary, assurances = [], moreLabel, links = [], art, tone }) {
  return (
    <Block id={id} labelledBy={titleId} own="brand" tone={tone} className="@container">
      <div className="lg:grid lg:min-h-[34rem] lg:grid-cols-12">
        <Reveal from="photo" className="aspect-[2/1] overflow-hidden bg-primary-dark lg:order-2 lg:col-span-5 lg:aspect-auto">
          <Photo src={image} sizes="(min-width: 1024px) 42vw, 100vw" className="h-full w-full object-cover" />
        </Reveal>
        <div className="w-full px-4 py-12 sm:px-6 sm:py-16 lg:col-span-7 lg:self-center lg:py-20 lg:pl-[max(2rem,calc(50cqw-38rem))] lg:pr-16">
          {eyebrow && <p className="kicker soft mb-4 font-medium">{eyebrow}</p>}
          <ScienceArt kind={art} className="mb-8 w-56 sm:w-72" />
          <h2 id={titleId} className={h2Class}>{title}</h2>
          <p className="soft mt-5 max-w-xl text-lg leading-relaxed">{body}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link cta={primary} className="btn btn-lg btn-on-deep">{primary.label}</Link>
            <Link cta={secondary} className="btn btn-lg btn-outline-light">{secondary.label}</Link>
          </div>
          <TextLink cta={tertiary} className="mt-6" />
          {links.some((link) => link.label) && (
            <div className="mt-10 border-t border-white/30 pt-5">
              <p className="soft text-[0.9375rem]">{moreLabel}</p>
              <ul className="mt-1 flex flex-wrap gap-x-6">
                {links.map((link, i) => (
                  <li key={i}><Link cta={link} className="flex min-h-11 items-center font-semibold underline-offset-4 hover:underline">{link.label}</Link></li>
                ))}
              </ul>
            </div>
          )}
          {assurances.length > 0 && (
            <ul className="soft mt-8 flex flex-wrap gap-x-6 gap-y-1 border-t border-white/30 pt-5 text-[0.9375rem]">
              {assurances.map((item) => <li key={item}>{item}</li>)}
            </ul>
          )}
        </div>
      </div>
    </Block>
  )
}
