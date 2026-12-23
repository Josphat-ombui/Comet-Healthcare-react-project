import { useCallback, useEffect, useState } from 'react'
import { IS_PREVIEW } from '../../lib/preview.js'
import { isBusy, TRY_AGAIN } from './busy.js'
import { firstCardPending } from './usePrompts.js'

const KEY = 'comet.greeting' // Greeted in this visit.
const AFTER = 5_000

function alreadyGreeted() {
  try {
    return Boolean(sessionStorage.getItem(KEY) || JSON.parse(sessionStorage.getItem('comet.chat'))?.length)
  } catch {
    return true // It could not be remembered, so it would come back on every page.
  }
}

/** [open, close]: the assistant's greeting, once in each visit, soon after the visitor arrives or after the first of the `cards`. */
export function useGreeting(allowed, cards) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!allowed || IS_PREVIEW) return undefined
    let timer
    const attempt = () => {
      if (alreadyGreeted()) return
      if (isBusy() || firstCardPending(cards)) {
        timer = setTimeout(attempt, TRY_AGAIN)
        return
      }
      try {
        sessionStorage.setItem(KEY, '1')
      } catch {
        return
      }
      setOpen(true)
    }
    // Counted from the start of the visit, not from each page.
    timer = setTimeout(attempt, Math.max(1_000, AFTER - performance.now()))
    return () => clearTimeout(timer)
  }, [allowed, cards])
  // Away from here (a page with a form, or the chat itself) it does not come back.
  useEffect(() => { if (!allowed) setOpen(false) }, [allowed])

  const close = useCallback(() => setOpen(false), [])
  return [open && allowed, close, setOpen]
}
