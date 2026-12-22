import { useCallback, useEffect, useRef, useState } from 'react'
import { IS_PREVIEW } from '../../lib/preview.js'
import { between, oneOf, promptTiming } from '../../lib/prompts.js'
import { isBusy, TRY_AGAIN } from './busy.js'

const PLACE_KEY = 'comet.prompts' // { seen, quietUntil }
const VISIT_KEY = 'comet.prompts.visit' // Cards shown in this visit.
const QUIET_DAYS = 90
const IN_EDITOR = /^popups\.prompts(?:\.items\.(\d+))?$/

function readPlace() {
  try {
    const { seen, quietUntil } = JSON.parse(localStorage.getItem(PLACE_KEY)) || {}
    return { seen: Array.isArray(seen) ? seen : [], quietUntil: quietUntil || 0 }
  } catch {
    return null // "Don't show these again" could not be remembered, so show none.
  }
}

function write(storage, key, value) {
  try {
    window[storage].setItem(key, JSON.stringify(value))
  } catch {
    // Full storage: the same card may come twice.
  }
}

function shownThisVisit() {
  try {
    return Number(sessionStorage.getItem(VISIT_KEY)) || 0
  } catch {
    return 0
  }
}

const canShow = (card) => card.visible && card.title.trim()

/** Any card the visitor has not met yet. After the last one, all but that one start again. */
function drawCard(items, seen) {
  const all = items.flatMap((item, index) => (canShow(item) ? [index] : []))
  const fresh = all.filter((index) => !seen.includes(index))
  if (fresh.length) return { index: oneOf(fresh), seen }
  const again = all.filter((index) => index !== seen.at(-1))
  return { index: oneOf(again.length ? again : all) ?? -1, seen: [] }
}

/**
 * Shows the cards of `content` one at a time in a random order, with a pause of
 * random length after each one. What a visitor has met is remembered, so no card
 * comes back before all of them have been seen.
 * While `free` is false no card is open or comes.
 */
export function usePrompts(content, free) {
  const { visible, items, firstAfter, everyFrom, everyTo, perVisit } = content
  const [current, setCurrent] = useState(null)
  const due = useRef(null) // When the next card may come.

  const rest = useCallback(() => {
    const { shortest, longest } = promptTiming({ everyFrom, everyTo })
    due.current = performance.now() + between(shortest, longest)
  }, [everyFrom, everyTo])
  const close = useCallback(() => {
    rest()
    setCurrent(null)
  }, [rest])
  const stop = useCallback(() => {
    if (!IS_PREVIEW) write('localStorage', PLACE_KEY, { ...readPlace(), quietUntil: Date.now() + QUIET_DAYS * 86_400_000 })
    close()
  }, [close])

  // The card is on the page, so it counts as met.
  const placed = useCallback(() => {
    const place = readPlace()
    if (IS_PREVIEW || !place || current === null) return
    write('localStorage', PLACE_KEY, { ...place, seen: [...drawCard(items, place.seen).seen, current] })
    write('sessionStorage', VISIT_KEY, shownThisVisit() + 1)
  }, [current, items])
  // There is no room for it beside a form just now.
  const blocked = useCallback(() => {
    due.current = performance.now() + TRY_AGAIN
    setCurrent(null)
  }, [])

  useEffect(() => { if (!free) setCurrent(null) }, [free])

  useEffect(() => {
    if (IS_PREVIEW || !visible || !free || current !== null) return undefined
    const timing = promptTiming({ firstAfter, perVisit })
    let timer
    const attempt = () => {
      const place = readPlace()
      if (!place || place.quietUntil > Date.now() || shownThisVisit() >= timing.perVisit) return
      if (isBusy()) {
        timer = setTimeout(attempt, TRY_AGAIN)
        return
      }
      const { index } = drawCard(items, place.seen)
      if (index >= 0) setCurrent(index)
    }
    due.current ??= timing.firstAfter * between(1, 1.5)
    timer = setTimeout(attempt, Math.max(TRY_AGAIN, due.current - performance.now()))
    return () => clearTimeout(timer)
  }, [visible, free, current, items, firstAfter, perVisit])

  // The website editor shows the card that is being changed, also a hidden one.
  useEffect(() => {
    if (!IS_PREVIEW) return undefined
    const onMessage = (event) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return
      if (event.data?.type !== 'comet:show') return
      const found = IN_EDITOR.exec(event.data.section || '')
      setCurrent(found ? Number(found[1] || 0) : null)
    }
    window.addEventListener('message', onMessage)
    // This file loads after the page, so ask the editor to say again what to show.
    window.parent.postMessage({ type: 'comet:ready' }, window.location.origin)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return { current: free && items[current] ? current : null, close, stop, rest, placed, blocked }
}
