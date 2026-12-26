import { useEffect, useRef, useState } from 'react'

/** Sticky, accessible in-page navigation with an IntersectionObserver-driven active state. */
export default function SectionNav({ sections = [] }) {
  const [active, setActive] = useState(sections[0]?.id || '')
  const strip = useRef(null)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined
    if (!sections.length) return undefined

    const nodes = sections
      .map((section) => document.getElementById(section.id))
      .filter(Boolean)
    if (!nodes.length) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target?.id) setActive(visible.target.id)
      },
      { rootMargin: '-140px 0px -62% 0px', threshold: [0, 0.15, 0.4, 0.75] }
    )

    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [sections])

  // Keep the current link in view where the row is wider than the screen.
  useEffect(() => {
    const row = strip.current
    const link = row?.querySelector('[aria-current]')
    if (link && row.scrollWidth > row.clientWidth) row.scrollTo?.({ left: link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2, behavior: 'smooth' })
  }, [active])

  return (
    <nav
      aria-label="On this page"
      className="sticky top-(--nav-h) z-30 border-b border-mist/70 bg-white/92 backdrop-blur-lg low:static"
    >
      <div ref={strip} className="scrollbar-none relative mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-1.5 sm:px-6 lg:justify-center-safe lg:px-8">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            onClick={() => setActive(section.id)}
            aria-current={active === section.id ? 'location' : undefined}
            className={`flex min-h-11 shrink-0 items-center rounded-full px-4 text-xs font-semibold transition-all duration-200 sm:text-[0.8125rem] ${
              active === section.id
                ? 'bg-primary text-white '
                : 'text-slate hover:bg-primary-50 hover:text-primary'
            }`}
          >
            {section.label}
          </a>
        ))}
      </div>
    </nav>
  )
}
