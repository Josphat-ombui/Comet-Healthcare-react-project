import { ArrowRight } from 'lucide-react'
import ScienceArt from '../art/ScienceArt.jsx'
import { Block, ColumnHead, wrap } from '../ui/Layout.jsx'
import { Link } from '../ui/SmartLink.jsx'

/** Where to go next: the few things most visitors come for, as large lines to press. */
export default function QuickLinks({ content }) {
  return (
    <Block id="next-steps" labelledBy="next-steps-title" own="brand" tone={content.tone}>
      <div className={`${wrap} grid gap-x-8 gap-y-10 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          <ColumnHead id="next-steps-title" eyebrow={content.eyebrow} title={content.title} highlight={content.highlight} />
          <p className="soft mt-5 max-w-md text-lg leading-relaxed">{content.lead}</p>
          <ScienceArt kind={content.art} className="mt-10 w-40 sm:w-56" />
        </div>
        <ul className="divide-y divide-white/35 border-y border-white/35 lg:col-span-7">
          {content.items.map(({ eyebrow, title, desc, to }, i) => (
            <li key={i}>
              <Link to={to} className="row-link group flex items-center justify-between gap-6 py-6 lg:py-8">
                <span>
                  <span className="soft block text-[0.9375rem]">{eyebrow}</span>
                  <span className="mt-1 block font-heading text-2xl font-semibold leading-tight tracking-tight decoration-2 underline-offset-[0.25em] group-hover:underline sm:text-3xl">{title}</span>
                  <span className="soft mt-2 block leading-relaxed">{desc}</span>
                </span>
                <span className="sr-only">{content.linkLabel}</span>
                <ArrowRight size={30} aria-hidden="true" className="shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Block>
  )
}
