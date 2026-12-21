/** True inside the website editor's preview frame, never for a normal visitor. */
export const IS_PREVIEW = typeof window !== 'undefined'
  && window.parent !== window
  && new URLSearchParams(window.location.search).has('edit-preview')
