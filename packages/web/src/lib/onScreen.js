// Tells an element whether it is on the screen: `data-shown` from the first time on, and `data-live`
// only while it can be seen, so nothing moves where nobody is looking.
let observer

export function watchOnScreen(element) {
  if (typeof IntersectionObserver === 'undefined') {
    element.dataset.shown = ''
    return undefined
  }
  observer ??= new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      target.toggleAttribute('data-live', isIntersecting)
      if (isIntersecting) target.dataset.shown = ''
    }
  }, { rootMargin: '0px 0px -6% 0px' })
  observer.observe(element)
  return () => observer.unobserve(element)
}
