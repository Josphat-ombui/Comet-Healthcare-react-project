import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Send, Trash2, X } from 'lucide-react'
import { MAX_QUESTION } from '../../../../shared/src/assistant.js'
import { useContent } from '../../context/ContentContext.jsx'
import { dayGreeting } from '../../lib/greeting.js'
import { IS_PREVIEW } from '../../lib/preview.js'
import { Link } from '../ui/SmartLink.jsx'
import ChatMenu from './ChatMenu.jsx'
import ChatMessageForm from './ChatMessageForm.jsx'
import { contactWays } from './corner.js'
import Ring from './Ring.jsx'
import { useChat } from './useChat.js'

// The chat fills a phone's screen, also one held sideways (the `low:` classes).
const isPhone = () => window.matchMedia?.('(width < 40rem), (height < 30rem) and (orientation: landscape)').matches

function Bubble({ turn, onLink, onOffer, offerLabel, children }) {
  const mine = turn.from === 'visitor'
  return (
    <li className={`flex flex-col gap-2 ${mine ? 'items-end' : 'items-start'}`}>
      <span className="sr-only">{mine ? 'You:' : 'Assistant:'}</span>
      <p className={`max-w-[88%] whitespace-pre-line px-3.5 py-2.5 text-[0.9375rem] leading-relaxed wrap-anywhere ${mine ? 'bg-primary text-white' : `bg-white text-ink ${['urgent', 'safety'].includes(turn.kind) ? 'border-l-4 border-danger' : ''}`}`}>
        {turn.text}
      </p>
      {(turn.links?.length > 0 || turn.offer) && (
        <div className="flex max-w-full flex-wrap gap-2">
          {turn.offer && <button type="button" onClick={onOffer} className="btn btn-primary px-3.5">{offerLabel}</button>}
          {turn.links?.map((link) => (
            <Link key={link.to} to={link.to} onClick={onLink} className="btn btn-secondary px-3.5">{link.label} <ArrowRight size={15} aria-hidden="true" /></Link>
          ))}
        </div>
      )}
      {children}
    </li>
  )
}

/**
 * The chat window. On a computer the page beside it stays usable; on a phone
 * it fills the screen and keeps the keyboard inside.
 */
export default function ChatPanel({ content, greeting, fact, mood, contact, onClose }) {
  const { site } = useContent()
  const { turns, thinking, ask, feel, add, clear } = useChat(site)
  const [question, setQuestion] = useState('')
  const [writing, setWriting] = useState(null) // The topic of the message being written.
  const dialog = useRef(null)
  const field = useRef(null)
  const title = useRef(null)
  const end = useRef(null)
  const log = useRef(null)

  useEffect(() => {
    const element = dialog.current
    if (!element.open) {
      if (isPhone() && !IS_PREVIEW) element.showModal()
      else element.show()
    }
    // On a phone the keyboard would hide the greeting, so the visitor opens it.
    if (!isPhone() && !IS_PREVIEW) field.current?.focus()
  }, [])

  // What the visitor chose on the greeting starts the conversation.
  const told = useRef(false)
  useEffect(() => {
    if (!mood || told.current) return
    told.current = true
    feel(mood)
  }, [mood, feel])

  const last = turns.at(-1)
  useEffect(() => {
    if (writing !== null || !turns.length) return
    // A long list of choices is read from its top.
    if (turns.at(-1).menu) log.current?.lastElementChild?.scrollIntoView?.({ block: 'start' })
    else end.current?.scrollIntoView?.({ block: 'end' })
  }, [turns, thinking, writing])

  const close = () => dialog.current.close()
  const leaveForPage = () => { if (isPhone()) close() }
  const send = (event) => {
    event.preventDefault()
    if (thinking || !question.trim()) return
    ask(question)
    setQuestion('')
  }
  // The website itself answers its own suggestions, which saves the AI service for real questions.
  const pick = (text) => ask(text, true)
  const startMessage = (topic) => setWriting(topic || last?.topic || 'general')
  const finishMessage = (text) => {
    if (text) add({ from: 'assistant', text })
    setWriting(null)
    setTimeout(() => (isPhone() ? title : field).current?.focus())
  }

  const ways = contact.visible ? contactWays(contact, site.global) : []
  const headerButton = 'flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-white transition-colors hover:bg-white/15'
  return (
    <dialog
      ref={dialog}
      aria-labelledby="chat-title"
      data-edit={IS_PREVIEW ? 'popups.chat' : undefined}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        close()
      }}
      className="fixed inset-0 z-50 m-0 h-dvh max-h-none w-full max-w-none animate-pop overflow-hidden bg-ice p-0 text-ink shadow-pop open:flex open:flex-col sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(40rem,calc(100dvh-6rem))] sm:w-[25rem] low:inset-0 low:h-dvh low:w-full"
    >
      <header className="flex items-center gap-3 bg-primary-deeper py-2 pl-4 low:py-0 pr-1 text-white">
        {writing === null ? <Ring className="text-azure" /> : (
          <button type="button" onClick={() => finishMessage()} aria-label="Back to the chat" className={`${headerButton} -ml-3`}><ArrowLeft size={20} aria-hidden="true" /></button>
        )}
        <h2 ref={title} id="chat-title" tabIndex={-1} className="min-w-0 flex-1 truncate py-2 text-base outline-none sm:text-lg font-semibold">{content.title}</h2>
        {writing === null && turns.length > 0 && (
          <button type="button" onClick={() => { clear(); field.current?.focus() }} aria-label="Clear this chat" title="Clear this chat" className={headerButton}><Trash2 size={18} aria-hidden="true" /></button>
        )}
        <button type="button" onClick={close} aria-label="Close" className={headerButton}><X size={21} aria-hidden="true" /></button>
      </header>

      {writing !== null ? (
        <ChatMessageForm content={content} topic={writing} questions={turns.filter((turn) => turn.from === 'visitor' && !turn.small).map((turn) => turn.text)} onReport={leaveForPage} onDone={finishMessage} />
      ) : (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
            <ol ref={log} role="log" aria-label="Conversation" className="grid gap-4">
              {greeting.visible ? (
                <>
                  <Bubble turn={{ from: 'assistant', text: `${dayGreeting()}! ${greeting.hello}` }} />
                  {fact && <Bubble turn={{ from: 'assistant', text: [fact.intro, fact.quote].filter(Boolean).join('\n') }} />}
                  {greeting.question && (
                    <Bubble turn={{ from: 'assistant', text: greeting.question }}>
                      {!turns.length && (
                        <div className="flex flex-wrap gap-2">
                          {greeting.wellLabel && <button type="button" onClick={() => feel('well')} className="btn btn-primary px-3.5">{greeting.wellLabel}</button>}
                          {greeting.unwellLabel && <button type="button" onClick={() => feel('unwell')} className="btn btn-secondary px-3.5">{greeting.unwellLabel}</button>}
                        </div>
                      )}
                    </Bubble>
                  )}
                </>
              ) : <Bubble turn={{ from: 'assistant', text: content.greeting }} />}
              {turns.map((turn, i) => (
                <Bubble key={i} turn={turn} onLink={leaveForPage} onOffer={() => startMessage(turn.topic)} offerLabel={content.messageLabel}>
                  {turn.menu && (
                    <ChatMenu
                      content={greeting}
                      services={site.services.list.items}
                      gentle={turn.menu === 'gentle'}
                      messageLabel={content.messageLabel}
                      bookLink={contact.link}
                      onAsk={pick}
                      onMessage={() => startMessage('general')}
                      onLink={leaveForPage}
                    />
                  )}
                </Bubble>
              ))}
              {thinking && (
                <li className="flex w-fit gap-1.5 bg-white px-4 py-4">
                  <span className="sr-only">Looking for an answer</span>
                  {[0, 1, 2].map((dot) => <span key={dot} aria-hidden="true" className="h-2 w-2 animate-pulse bg-primary" style={{ borderRadius: 999, animationDelay: `${dot * 200}ms` }} />)}
                </li>
              )}
            </ol>
            {!turns.length && (
              <ul className="mt-4 grid justify-items-start gap-2">
                {content.suggestions.map(({ label }, i) => label && (
                  <li key={i}><button type="button" onClick={() => pick(label)} className="btn btn-secondary px-3.5 text-left">{label}</button></li>
                ))}
              </ul>
            )}
            <div ref={end} className="scroll-mb-4" />
          </div>

          <footer className="max-h-[50%] shrink-0 overflow-y-auto border-t border-mist bg-white low:flex low:flex-wrap low:items-center">
            <form onSubmit={send} className="flex items-stretch gap-2 p-3 low:min-w-40 low:flex-1 low:py-2">
              <label htmlFor="chat-question" className="sr-only">{content.placeholder || 'Your question'}</label>
              <input ref={field} id="chat-question" value={question} maxLength={MAX_QUESTION} onChange={(event) => setQuestion(event.target.value)} placeholder={content.placeholder} autoComplete="off" enterKeyHint="send" className="input min-w-0 flex-1 !text-base" />
              <button type="submit" aria-label="Send" aria-disabled={thinking || !question.trim()} className="btn btn-primary w-12 shrink-0"><Send size={18} aria-hidden="true" /></button>
            </form>
            <div className="flex flex-wrap items-center justify-between gap-x-2 px-3 low:gap-x-0">
              <button type="button" onClick={() => startMessage()} className="min-h-11 cursor-pointer text-sm font-semibold text-primary underline-offset-4 hover:underline">{content.messageLabel || 'Send a message'}</button>
              <ul className="flex">
                {ways.map(({ icon: Glyph, label, to }) => (
                  <li key={label}><Link to={to} onClick={leaveForPage} aria-label={label} title={label} className="flex h-11 w-11 items-center justify-center text-primary transition-colors hover:bg-primary-50"><Glyph size={19} aria-hidden="true" /></Link></li>
                ))}
              </ul>
            </div>
            {content.privacy && <p className="px-3 pb-3 text-xs leading-relaxed text-slate low:w-full low:pb-2">{content.privacy}</p>}
          </footer>
        </>
      )}
    </dialog>
  )
}
