import { useEffect, useState } from 'react'
import { ENQUIRY_TOPICS } from '../../../shared/src/enquiries.js'
import { api } from './api.js'

const OFFLINE = { topics: ENQUIRY_TOPICS.map(({ code, label }) => ({ code, label, recipient: null })), people: [] }

/** Who receives each topic and who can be written to by name. */
export function useRecipients() {
  const [state, setState] = useState({ ...OFFLINE, loading: true })
  useEffect(() => {
    let active = true
    api.get('/inquiries/recipients')
      .then((data) => active && setState({ ...data, loading: false }))
      .catch(() => active && setState({ ...OFFLINE, loading: false }))
    return () => { active = false }
  }, [])
  return state
}

/** An id for one filled-in form, so that sending it twice saves it once. */
export const newSubmissionKey = () => globalThis.crypto?.randomUUID?.()
