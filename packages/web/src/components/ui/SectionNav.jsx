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
      className="sticky top-(--nav-h) z-30 border-b border-mist/80 bg-white low:static"
    >
      <div ref={strip} className="scrollbar-none relative mx-auto flex max-w-7xl gap-6 overflow-x-auto px-4 sm:px-6 lg:gap-8 lg:px-8">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            onClick={() => setActive(section.id)}
            aria-current={active === section.id ? 'location' : undefined}
            className={`flex min-h-12 shrink-0 items-center border-b-2 pt-0.5 text-[0.9375rem] font-medium transition-colors ${
              active === section.id ? 'border-primary text-ink' : 'border-transparent text-slate hover:text-ink'
            }`}
          >
            {section.label}
          </a>
        ))}
      </div>
    </nav>
  )
}
