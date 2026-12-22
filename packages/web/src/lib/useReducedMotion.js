import { useSyncExternalStore } from 'react'

const query = typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : null

function subscribe(onChange) {
  query?.addEventListener('change', onChange)
  return () => query?.removeEventListener('change', onChange)
}

/** True when the visitor asked their device for less movement. */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => Boolean(query?.matches))
}
