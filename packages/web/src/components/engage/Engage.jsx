import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useContent } from '../../context/ContentContext.jsx'
import { IS_PREVIEW } from '../../lib/preview.js'
import { promptTiming } from '../../lib/prompts.js'
import { isBusy, TRY_AGAIN } from './busy.js'
import ContactButton from './ContactButton.jsx'
import PromptCard from './PromptCard.jsx'
import { usePrompts } from './usePrompts.js'
import WelcomeCard from './WelcomeCard.jsx'

const SEEN_KEY = 'comet.welcome'
const FIRST_LOOK = 12_000

// Pages with a form of their own, where the visitor is already busy.
const QUIET = /^\/(?:book|contact|portal|safety|login|register|forgot-password|reset-password)(?:\/|$)/

function alreadySeen() {
  try {
    return Boolean(localStorage.getItem(SEEN_KEY))
  } catch {
    return true // It could not be remembered, so it would come back on every visit.
  }
}

function remember() {
  try {
    localStorage.setItem(SEEN_KEY, new Date().toISOString())
  } catch {
    // Full storage: the card may show once more.
  }
}

/** The welcome card, once per visitor, when they have had time to look around. */
function useWelcome(allowed) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!allowed || IS_PREVIEW || alreadySeen()) return undefined
    let timer
    const attempt = () => {
      if (isBusy()) {
        timer = setTimeout(attempt, TRY_AGAIN)
        return
      }
      remember()
      setOpen(true)
    }
    // Counted from the start of the visit, not from each page.
    timer = setTimeout(attempt, Math.max(TRY_AGAIN, FIRST_LOOK - performance.now()))
    return () => clearTimeout(timer)
  }, [allowed])

  // The website editor shows the card while its words are being changed.
  useEffect(() => {
    if (!IS_PREVIEW) return undefined
    const onMessage = (event) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return
      if (event.data?.type === 'comet:show') setOpen(event.data.section === 'popups.welcome')
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const close = useCallback(() => setOpen(false), [])
  return [open && allowed, close]
}

/** Friendly prompts in the corners of the page. */
export default function Engage() {
  const { pathname } = useLocation()
  const { welcome, contact, prompts } = useContent().site.popups
  const quiet = QUIET.test(pathname)
  const [welcomeOpen, closeWelcome] = useWelcome(!quiet && welcome.visible)
  const { current, close, stop, rest } = usePrompts(prompts, !quiet && !welcomeOpen)

  const leaveWelcome = useCallback(() => {
    rest()
    closeWelcome()
  }, [rest, closeWelcome])

  if (quiet) return null
  return (
    <div className="engage">
      {welcomeOpen && <WelcomeCard content={welcome} onClose={leaveWelcome} />}
      {current !== null && (
        <PromptCard
          key={`${current}-${prompts.items[current].design}-${prompts.items[current].side}`}
          item={prompts.items[current]}
          index={current}
          stay={promptTiming(prompts).stay}
          stopLabel={prompts.closeLabel}
          onClose={close}
          onStop={stop}
        />
      )}
      {contact.visible && <ContactButton content={contact} aside={welcomeOpen || current !== null} />}
    </div>
  )
}
