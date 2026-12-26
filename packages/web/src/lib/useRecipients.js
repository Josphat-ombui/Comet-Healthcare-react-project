import { useEffect, useState } from 'react'
import { useContent } from '../context/ContentContext.jsx'
import { DEFAULT_TOPIC, ENQUIRY_TOPICS } from '../../../shared/src/enquiries.js'
import { api } from './api.js'

const OFFLINE = { topics: ENQUIRY_TOPICS.map(({ code, label }) => ({ code, label, recipient: null })), people: [] }

/** The topic to start with: `code` when the website offers it, or else the general one. */
export const offeredTopic = (labels, code) => (labels[code]?.trim() ? code : DEFAULT_TOPIC)

/** Who receives each topic and who can be written to by name. A topic without words on the website is not offered. */
export function useRecipients() {
  const labels = useContent().site.contact.details.topics
  const [state, setState] = useState({ ...OFFLINE, loading: true })
  useEffect(() => {
    let active = true
    api.get('/inquiries/recipients')
      .then((data) => active && setState({ ...data, loading: false }))
      .catch(() => active && setState({ ...OFFLINE, loading: false }))
    return () => { active = false }
  }, [])
  const topics = state.topics
    .filter(({ code }) => code === DEFAULT_TOPIC || labels[code] === undefined || labels[code].trim())
    .map((topic) => ({ ...topic, label: labels[topic.code]?.trim() || topic.label }))
  return { ...state, topics }
}

/** An id for one filled-in form, so that sending it twice saves it once. */
export const newSubmissionKey = () => globalThis.crypto?.randomUUID?.()
