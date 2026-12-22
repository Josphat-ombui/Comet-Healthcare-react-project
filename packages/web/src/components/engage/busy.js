import { useEffect, useState } from 'react'

/** How long to wait before looking again whether the visitor is busy. */
export const TRY_AGAIN = 4_000

/** The visitor is away, typing, or already has something open. */
export const isBusy = () => document.hidden
  || Boolean(document.querySelector('dialog[open], [role="dialog"], #mobile-menu, #contact-options, [data-popup]'))
  || Boolean(document.activeElement?.matches('input, textarea, select'))

/** What a visitor fills in or presses to send a form or make a booking. */
const CONTROLS = 'main :is(input, select, textarea), main :is(form, [data-steps]) button'
const ROOM = 8

/**
 * Whether a popup lies over a form field or a form's buttons. It is measured
 * where it comes to rest, so it does not matter that it is still moving.
 */
export function coversForm(popup) {
  const left = popup.offsetLeft - ROOM
  const top = popup.offsetTop - ROOM
  const right = popup.offsetLeft + popup.offsetWidth + ROOM
  const bottom = popup.offsetTop + popup.offsetHeight + ROOM
  return [...document.querySelectorAll(CONTROLS)].some((control) => {
    const box = control.getBoundingClientRect()
    return box.width > 0 && box.left < right && box.right > left && box.top < bottom && box.bottom > top
  })
}

/** True from the first touch of a form on this page until the visitor leaves the page. */
export function useFillingIn(page) {
  const [usedOn, setUsedOn] = useState(null)
  useEffect(() => {
    const onUse = (event) => event.target.closest?.(CONTROLS) && setUsedOn(page)
    document.addEventListener('focusin', onUse)
    document.addEventListener('click', onUse, true) // Safari does not focus a button that is pressed.
    return () => {
      setUsedOn(null)
      document.removeEventListener('focusin', onUse)
      document.removeEventListener('click', onUse, true)
    }
  }, [page])
  return usedOn === page
}
