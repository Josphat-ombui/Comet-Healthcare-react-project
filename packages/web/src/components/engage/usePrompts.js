import { useCallback, useEffect, useRef, useState } from 'react'
import { IS_PREVIEW } from '../../lib/preview.js'
import { promptTiming } from '../../lib/prompts.js'
import { isBusy, TRY_AGAIN } from './busy.js'

const PLACE_KEY = 'comet.prompts' // { next, quietUntil }
const VISIT_KEY = 'comet.prompts.visit' // Cards shown in this visit.
const QUIET_DAYS = 90
const IN_EDITOR = /^popups\.prompts(?:\.items\.(\d+))?$/

function readPlace() {
  try {
    return { next: 0, quietUntil: 0, ...JSON.parse(localStorage.getItem(PLACE_KEY)) }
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

/** The next card in the list from `start` on, and round again to the first. */
function nextCard(items, start) {
  for (let step = 0; step < items.length; step += 1) {
    const index = (start + step) % items.length
    if (canShow(items[index])) return index
  }
  return -1
}

/**
 * Shows the cards of `content` one at a time, with a pause after each one.
 * Visitors carry on where they stopped last time, so they meet every card.
 * While `free` is false no card is open or comes.
 */
export function usePrompts(content, free) {
  const { visible, items, firstAfter, every, stay, perVisit } = content
  const [current, setCurrent] = useState(null)
  const restFrom = useRef(null) // When the last popup was closed.

  const rest = useCallback(() => { restFrom.current = performance.now() }, [])
  const close = useCallback(() => {
    rest()
    setCurrent(null)
  }, [rest])
  const stop = useCallback(() => {
    if (!IS_PREVIEW) write('localStorage', PLACE_KEY, { ...readPlace(), quietUntil: Date.now() + QUIET_DAYS * 86_400_000 })
    close()
  }, [close])

  useEffect(() => { if (!free) setCurrent(null) }, [free])

  useEffect(() => {
    if (IS_PREVIEW || !visible || !free || current !== null) return undefined
    const timing = promptTiming({ firstAfter, every, stay, perVisit })
    let timer
    const attempt = () => {
      const place = readPlace()
      if (!place || place.quietUntil > Date.now() || shownThisVisit() >= timing.perVisit) return
      if (isBusy()) {
        timer = setTimeout(attempt, TRY_AGAIN)
        return
      }
      const index = nextCard(items, place.next % items.length || 0)
      if (index < 0) return
      write('localStorage', PLACE_KEY, { ...place, next: index + 1 })
      write('sessionStorage', VISIT_KEY, shownThisVisit() + 1)
      setCurrent(index)
    }
    const due = restFrom.current === null ? timing.firstAfter : restFrom.current + timing.every
    timer = setTimeout(attempt, Math.max(TRY_AGAIN, due - performance.now()))
    return () => clearTimeout(timer)
  }, [visible, free, current, items, firstAfter, every, stay, perVisit])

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

  return { current: free && items[current] ? current : null, close, stop, rest }
}
