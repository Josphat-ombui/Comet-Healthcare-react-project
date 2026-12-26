import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useContent } from '../../context/ContentContext.jsx'
import { IS_PREVIEW } from '../../lib/preview.js'
import { pickTip } from '../../lib/greeting.js'
import { between, promptTiming } from '../../lib/prompts.js'
import { isBusy, TRY_AGAIN, useFillingIn } from './busy.js'
import ChatButton from './ChatButton.jsx'
import ContactButton from './ContactButton.jsx'
import GreetingCard from './GreetingCard.jsx'
import PromptCard from './PromptCard.jsx'
import { useGreeting } from './useGreeting.js'
import { firstCardPending, usePrompts } from './usePrompts.js'
import WelcomeCard from './WelcomeCard.jsx'

const ChatPanel = lazy(() => import('./ChatPanel.jsx'))

const SEEN_KEY = 'comet.welcome'
const FIRST_LOOK = [8_000, 16_000]

// Pages with a form of their own: the chat and its greeting stay away.
const QUIET = /^\/(?:book|contact|portal|safety|login|register|forgot-password|reset-password)(?:\/|$)/
// The pop-up cards come on every public page, and keep clear of its forms.
const PRIVATE = /^\/(?:portal|login|register|forgot-password|reset-password)(?:\/|$)/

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

// The parts of the editor whose words are in each popup.
const SHOWS = { welcome: ['popups.welcome'], greeting: ['popups.greeting'], chat: ['popups.chat', 'popups.replies', 'popups.replyLinks'] }

/** The website editor shows a popup while its words are being changed. */
function useShownInEditor(sections, setOpen) {
  useEffect(() => {
    if (!IS_PREVIEW) return undefined
    const onMessage = (event) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return
      if (event.data?.type === 'comet:show') setOpen(sections.includes(event.data.section))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [sections, setOpen])
}

/** The welcome card, once per visitor, when they have had time to look around. */
function useWelcome(allowed, cards) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!allowed || IS_PREVIEW || alreadySeen()) return undefined
    let timer
    const attempt = () => {
      if (isBusy() || firstCardPending(cards)) {
        timer = setTimeout(attempt, TRY_AGAIN)
        return
      }
      remember()
      setOpen(true)
    }
    // Counted from the start of the visit, not from each page.
    timer = setTimeout(attempt, Math.max(TRY_AGAIN, between(...FIRST_LOOK) - performance.now()))
    return () => clearTimeout(timer)
  }, [allowed, cards])

  useShownInEditor(SHOWS.welcome, setOpen)

  const close = useCallback(() => setOpen(false), [])
  return [open && allowed, close]
}

/** Friendly prompts in the corners of the page. */
export default function Engage() {
  const { pathname } = useLocation()
  const { popups, global } = useContent().site
  const { greeting, welcome, chat, contact, prompts } = popups
  const quiet = QUIET.test(pathname)
  // One hello is enough: the assistant's takes the place of the welcome card.
  const greets = chat.visible && greeting.visible
  const [welcomeOpen, closeWelcome] = useWelcome(!quiet && welcome.visible && !greets, prompts)
  const [chatOpen, setChatOpen] = useState(false)
  const [greetingOpen, closeGreeting, setGreetingOpen] = useGreeting(!quiet && greets && !chatOpen, prompts)
  const [tip] = useState(() => pickTip(greeting.tips))
  const fillingIn = useFillingIn(pathname)
  const { current, close, stop, rest, placed, blocked } = usePrompts(prompts, !PRIVATE.test(pathname) && !fillingIn && !welcomeOpen && !greetingOpen && !chatOpen)
  useShownInEditor(SHOWS.chat, setChatOpen)
  useShownInEditor(SHOWS.greeting, setGreetingOpen)
  // The page with a form comes first; the conversation is kept for later.
  useEffect(() => { if (quiet) setChatOpen(false) }, [quiet])

  const leaveWelcome = useCallback(() => {
    rest()
    closeWelcome()
  }, [rest, closeWelcome])

  const closeChat = useCallback(() => {
    rest()
    setChatOpen(false)
  }, [rest])

  const leaveGreeting = useCallback(() => {
    rest()
    closeGreeting()
  }, [rest, closeGreeting])

  const openChat = () => setChatOpen(true)

  if (PRIVATE.test(pathname)) return null
  const aside = welcomeOpen || greetingOpen || current !== null
  return (
    <div className="engage">
      {welcomeOpen && <WelcomeCard key={prompts.entry} content={welcome} entry={prompts.entry} onClose={leaveWelcome} />}
      {greetingOpen && <GreetingCard key={prompts.entry} content={greeting} entry={prompts.entry} name={chat.title} tip={tip} callLabel={prompts.callLabel} phone={global.phone} onAsk={openChat} onClose={leaveGreeting} />}
      {current !== null && (
        <PromptCard
          key={`${current}-${prompts.items[current].design}-${prompts.items[current].side}-${prompts.entry}`}
          item={prompts.items[current]}
          index={current}
          entry={prompts.entry}
          stay={promptTiming(prompts).stay}
          stopLabel={prompts.closeLabel}
          callLabel={prompts.callLabel}
          phone={global.phone}
          askLabel={prompts.askLabel}
          onAsk={!quiet && chat.visible ? openChat : undefined}
          onClose={close}
          onStop={stop}
          onPlaced={placed}
          onBlocked={blocked}
        />
      )}
      {!quiet && (chat.visible
        ? <ChatButton label={chat.buttonLabel || chat.title} open={chatOpen} onOpen={openChat} aside={aside} />
        : contact.visible && <ContactButton content={contact} aside={aside} />)}
      {!quiet && chat.visible && chatOpen && (
        <Suspense fallback={null}><ChatPanel content={chat} greeting={greeting} tip={tip} contact={contact} onClose={closeChat} /></Suspense>
      )}
    </div>
  )
}
