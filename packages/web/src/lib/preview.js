import { useSyncExternalStore } from 'react'

/** True inside the website editor's preview frame, never for a normal visitor. */
export const IS_PREVIEW = typeof window !== 'undefined'
  && window.parent !== window
  && new URLSearchParams(window.location.search).has('edit-preview')

// The field that is open in the editor, so the page can show words that visitors
// only see later, such as the thank-you after a form.
let field = ''
const listeners = new Set()

export function setPreviewField(path) {
  field = path || ''
  listeners.forEach((listener) => listener())
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** The first of the `paths` that holds the field being edited in the preview, or ''. */
export function usePreviewField(...paths) {
  return useSyncExternalStore(subscribe, () => paths.find((path) => field === path || field.startsWith(`${path}.`)) || '', () => '')
}
