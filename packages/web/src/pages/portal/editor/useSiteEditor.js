import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useContent } from '../../../context/ContentContext.jsx'
import { diffContent, resolveContent, sameContent, setAt } from '../../../content/model.js'
import { api } from '../../../lib/api.js'

const SAVE_DELAY = 800
const UNDO_STEPS = 100
// Typing in one field counts as one undo step until there is a pause.
const TYPING_PAUSE = 1500

/**
 * The website being edited. Every change is saved as a draft by itself;
 * visitors see it only after `publish`.
 */
export function useSiteEditor() {
  const { showChanges } = useContent()
  const [state, setState] = useState(null) // { content, past, future }
  const [live, setLive] = useState(null) // { changes, version, publishedAt }
  const [saving, setSaving] = useState('saved') // saved | waiting | saving | failed | conflict
  const [loadError, setLoadError] = useState('')
  const revision = useRef(0)
  const savedContent = useRef(null)
  const latest = useRef(null)
  const lastEdit = useRef({ path: null, at: 0 })
  const running = useRef(null)

  const load = useCallback(async () => {
    setLoadError('')
    try {
      const data = await api.get('/admin/content')
      const content = resolveContent(data.draft)
      revision.current = data.revision
      savedContent.current = content
      latest.current = content
      setState({ content, past: [], future: [] })
      setLive({ changes: data.published, version: data.version, publishedAt: data.publishedAt })
      setSaving('saved')
    } catch (error) {
      setLoadError(error.message)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const content = state?.content
  latest.current = content ?? latest.current

  /** Save now. Saves run one after another so the draft always ends up with the latest words. */
  const save = useCallback(async () => {
    while (running.current) await running.current
    const next = latest.current
    if (!next || savedContent.current === next) return true
    setSaving('saving')
    running.current = api.put('/admin/content/draft', { changes: diffContent(next), revision: revision.current })
      .then((res) => {
        revision.current = res.revision
        savedContent.current = next
        setSaving(latest.current === next ? 'saved' : 'waiting')
        return true
      })
      .catch((error) => {
        setSaving(error.status === 409 ? 'conflict' : 'failed')
        return false
      })
      .finally(() => { running.current = null })
    return running.current
  }, [])

  useEffect(() => {
    if (!content || content === savedContent.current || saving === 'conflict') return undefined
    setSaving((current) => (current === 'saving' ? current : 'waiting'))
    const timer = setTimeout(save, SAVE_DELAY)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, save])

  // Closing the tab in the middle of a change should not lose it.
  useEffect(() => {
    if (saving === 'saved') return undefined
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [saving])

  /** Replace everything as one undo step, or as part of the current one. */
  const change = useCallback((next, group = null) => {
    const now = Date.now()
    const joins = group !== null && lastEdit.current.path === group && now - lastEdit.current.at < TYPING_PAUSE
    lastEdit.current = { path: group, at: now }
    setState((current) => {
      const content = typeof next === 'function' ? next(current.content) : next
      if (content === current.content) return current
      return {
        content,
        past: joins && current.past.length ? current.past : [...current.past.slice(-UNDO_STEPS), current.content],
        future: [],
      }
    })
  }, [])

  const update = useCallback((path, value, { typing = false } = {}) => {
    change((current) => setAt(current, path, value), typing ? path : null)
  }, [change])

  const undo = useCallback(() => {
    lastEdit.current = { path: null, at: 0 }
    setState((current) => (current.past.length
      ? { content: current.past.at(-1), past: current.past.slice(0, -1), future: [current.content, ...current.future] }
      : current))
  }, [])

  const redo = useCallback(() => {
    lastEdit.current = { path: null, at: 0 }
    setState((current) => (current.future.length
      ? { content: current.future[0], past: [...current.past, current.content], future: current.future.slice(1) }
      : current))
  }, [])

  const publish = useCallback(async () => {
    if (!(await save())) throw new Error('Your last change could not be saved. Check your internet connection and try again.')
    const result = await api.post('/admin/content/publish', { revision: revision.current })
    revision.current = result.revision
    const published = resolveContent(result.changes)
    savedContent.current = published
    latest.current = published
    setState((current) => ({ ...current, content: published }))
    setLive({ changes: result.changes, version: result.version, publishedAt: result.publishedAt })
    setSaving('saved')
    showChanges(result.changes)
    return result
  }, [save, showChanges])

  const published = useMemo(() => resolveContent(live?.changes), [live])
  const unpublished = useMemo(() => Boolean(content) && !sameContent(content, published), [content, published])

  return {
    content,
    published,
    live,
    unpublished,
    saving,
    loadError,
    canUndo: Boolean(state?.past.length),
    canRedo: Boolean(state?.future.length),
    load,
    save,
    change,
    update,
    undo,
    redo,
    publish,
  }
}
