// Loads the website's edited content once and shares it with every page.
// `site` is always the complete tree, so pages read it without fallbacks.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'
import { IS_PREVIEW } from '../lib/preview.js'
import { resolveContent } from '../content/model.js'

const CACHE_KEY = 'comet.site'
// A first visit waits this long at most for edits, to avoid showing old wording first.
const FIRST_PAINT_WAIT = 1000

const ORIGINAL = resolveContent()
const ContentContext = createContext({ site: ORIGINAL, look: ORIGINAL.look, showChanges: () => {}, tryLook: () => {} })

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || null
  } catch {
    return null
  }
}

function writeCache(changes) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(changes))
  } catch {
    // Private browsing or full storage: the next visit simply loads it again.
  }
}

export function ContentProvider({ children }) {
  const [changes, setChanges] = useState(() => (IS_PREVIEW ? null : readCache()))
  const [waiting, setWaiting] = useState(changes === null)

  useEffect(() => {
    if (IS_PREVIEW) {
      const onMessage = (event) => {
        if (event.origin !== window.location.origin || event.source !== window.parent) return
        if (event.data?.type !== 'comet:content') return
        setChanges(event.data.changes)
        setWaiting(false)
      }
      window.addEventListener('message', onMessage)
      window.parent.postMessage({ type: 'comet:ready' }, window.location.origin)
      return () => window.removeEventListener('message', onMessage)
    }

    let active = true
    const timer = setTimeout(() => setWaiting(false), FIRST_PAINT_WAIT)
    api.get('/content/site')
      .then((res) => {
        if (!active) return
        writeCache(res.changes || {})
        setChanges(res.changes || {})
      })
      .catch(() => {}) // The original content is already complete.
      .finally(() => active && setWaiting(false))
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  /** Show just-published content at once, without waiting for the server. */
  const showChanges = useCallback((next) => {
    writeCache(next)
    setChanges(next)
  }, [])

  const site = useMemo(() => resolveContent(changes), [changes])
  // Colours chosen in the website editor, which wears them before visitors see them.
  const [tried, tryLook] = useState(null)
  const value = useMemo(() => ({ site, look: tried || site.look, showChanges, tryLook }), [site, tried, showChanges])

  return <ContentContext.Provider value={value}>{waiting ? null : children}</ContentContext.Provider>
}

export function useContent() {
  return useContext(ContentContext)
}
