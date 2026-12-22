import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useContent } from '../../context/ContentContext.jsx'
import { IS_PREVIEW } from '../../lib/preview.js'
import ContactButton from './ContactButton.jsx'
import WelcomeCard from './WelcomeCard.jsx'

const SEEN_KEY = 'comet.welcome'
const FIRST_LOOK = 12_000
const TRY_AGAIN = 4_000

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

const isBusy = () => document.hidden
  || Boolean(document.querySelector('dialog[open], [role="dialog"], #mobile-menu, #contact-options'))
  || Boolean(document.activeElement?.matches('input, textarea, select'))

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
  const { welcome, contact } = useContent().site.popups
  const quiet = QUIET.test(pathname)
  const [welcomeOpen, closeWelcome] = useWelcome(!quiet && welcome.visible)

  if (quiet) return null
  return (
    <div className="engage">
      {welcomeOpen && <WelcomeCard content={welcome} onClose={closeWelcome} />}
      {contact.visible && <ContactButton content={contact} aside={welcomeOpen} />}
    </div>
  )
}
