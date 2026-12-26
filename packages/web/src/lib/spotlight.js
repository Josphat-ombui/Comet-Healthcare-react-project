// The soft light under the mouse on cards. One listener for the whole page writes where the mouse is
// on the card it is over; styles/motion.css draws the light.
export function followMouse() {
  if (!window.matchMedia?.('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return undefined
  let frame = 0
  const move = (event) => {
    const card = event.target.closest?.('.lift-line')
    if (!card || frame) return
    const { clientX, clientY } = event
    frame = requestAnimationFrame(() => {
      frame = 0
      const box = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${Math.round(clientX - box.left)}px`)
      card.style.setProperty('--my', `${Math.round(clientY - box.top)}px`)
    })
  }
  document.addEventListener('pointermove', move, { passive: true })
  return () => {
    cancelAnimationFrame(frame)
    document.removeEventListener('pointermove', move)
  }
}
