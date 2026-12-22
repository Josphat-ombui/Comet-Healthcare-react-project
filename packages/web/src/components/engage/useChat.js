import { useCallback, useEffect, useRef, useState } from 'react'
import { answer, feelingReply, isSafetyMatter, MAX_QUESTION } from '../../../../shared/src/assistant.js'
import { api } from '../../lib/api.js'

const KEY = 'comet.chat' // The conversation, for this browser tab only.
const KEPT = 40
// The server says when no language model is set up; then this page answers by itself.
let alone = false

function readTurns() {
  try {
    const turns = JSON.parse(sessionStorage.getItem(KEY))
    return Array.isArray(turns) ? turns : []
  } catch {
    return []
  }
}

async function findReply(site, questions, ready) {
  const own = answer(site, questions.at(-1), questions.slice(0, -1))
  // Fixed answers are the same everywhere, so those words never leave the browser.
  if (own.fixed || ready || alone) return own
  try {
    const sent = questions.filter((text, i) => i === questions.length - 1 || !isSafetyMatter(text)).slice(-4)
    const { reply } = await api.post('/assistant', { questions: sent })
    if (reply) return reply
    alone = true
  } catch (error) {
    // Too many questions at once passes; anything else will not get better in this visit.
    if (error.status !== 429) alone = true
  }
  return own
}

/** The conversation: `turns` of { from, text, links, topic, offer }, oldest first. */
export function useChat(site) {
  const [turns, setTurns] = useState(readTurns)
  const [thinking, setThinking] = useState(false)
  const latest = useRef(turns)
  const live = useRef(true)

  useEffect(() => {
    live.current = true
    return () => { live.current = false }
  }, [])

  const add = useCallback((turn) => {
    latest.current = [...latest.current, turn].slice(-KEPT)
    try {
      sessionStorage.setItem(KEY, JSON.stringify(latest.current))
    } catch {
      // Full storage: the conversation is gone after a reload.
    }
    if (live.current) setTurns(latest.current)
  }, [])

  /** The visitor says how they are: 'well' or 'unwell'. Small talk is never sent to anyone. */
  const feel = useCallback((mood) => {
    const { wellLabel, unwellLabel } = site.popups.greeting
    add({ from: 'visitor', text: mood === 'well' ? wellLabel : unwellLabel, small: true })
    add({ from: 'assistant', ...feelingReply(site, mood) })
  }, [add, site])

  /** `ready` means that the website is sure to have the answer. */
  const ask = async (text, ready = false) => {
    const question = text.trim().slice(0, MAX_QUESTION)
    if (!question || thinking) return
    add({ from: 'visitor', text: question, small: answer(site, question).kind === 'feeling' })
    setThinking(true)
    const questions = latest.current.filter((turn) => turn.from === 'visitor' && (!turn.small || turn === latest.current.at(-1))).map((turn) => turn.text)
    const { text: reply, links, topic, offer, kind, menu } = await findReply(site, questions, ready)
    add({ from: 'assistant', text: reply, links, topic, offer, kind, menu })
    if (live.current) setThinking(false)
  }

  const clear = () => {
    latest.current = []
    sessionStorage.removeItem(KEY)
    setTurns([])
  }

  return { turns, thinking, ask, feel, add, clear }
}
