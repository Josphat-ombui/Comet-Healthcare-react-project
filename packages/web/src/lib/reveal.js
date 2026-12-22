// One IntersectionObserver for every element that appears on scroll.
let observer

function show(entries) {
  const counts = new Map()
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    const { target } = entry
    const group = target.closest('[data-stagger]')
    if (group) {
      const index = counts.get(group) || 0
      counts.set(group, index + 1)
      target.style.setProperty('--reveal-i', index)
    }
    // In a row that swipes sideways the cards beyond the edge would stay empty until touched.
    const together = group && group.scrollWidth > group.clientWidth ? group.querySelectorAll('[data-reveal]') : [target]
    for (const element of together) {
      element.dataset.shown = ''
      observer.unobserve(element)
    }
  }
}

/** Marks `element` with `data-shown` the first time it is on the screen. Returns a cleanup. */
export function revealWhenSeen(element) {
  if (typeof IntersectionObserver === 'undefined') {
    element.dataset.shown = ''
    return undefined
  }
  // A little above the bottom edge, whatever the height of the element.
  observer ??= new IntersectionObserver(show, { rootMargin: '0px 0px -8% 0px' })
  observer.observe(element)
  return () => observer.unobserve(element)
}
