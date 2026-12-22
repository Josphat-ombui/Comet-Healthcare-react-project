import { useContent } from '../context/ContentContext.jsx'

/**
 * The Comet logo, with the rest of the company name beside it when `lockup` is set.
 * A logo chosen in the website editor replaces both. Set the size by height in `markClassName`;
 * `wordsClassName` can hide the words where there is no room.
 */
export default function Logo({ lockup = true, markClassName = 'h-12 lg:h-14', wordsClassName = '' }) {
  const { global } = useContent().site
  if (global.logo) return <img src={global.logo} alt={global.brand} className={`${markClassName} w-auto max-w-56 object-contain`} />

  // The drawing already says "Comet", so only the words after it are written out.
  const words = global.brand.replace(/^comet\b\s*/i, '')

  return (
    <span className="inline-flex max-w-full flex-wrap items-center gap-2.5 lg:gap-3">
      <img src="/images/comet-logo.svg" alt={lockup && words ? 'Comet' : global.brand} width="641" height="261" className={`${markClassName} w-auto max-w-full shrink-0 object-contain`} />
      {lockup && words && (
        <span className={`font-heading text-base font-bold leading-none tracking-tight text-primary-deeper lg:text-lg ${wordsClassName}`}>{words}</span>
      )}
    </span>
  )
}
