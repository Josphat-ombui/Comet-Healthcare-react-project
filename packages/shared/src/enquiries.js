// Website enquiry topics. Each topic has one owner, chosen by an administrator;
// anything that matches no topic goes to the default (info) inbox only.

import { SAFETY_TOPIC } from './safety.js'

export const DEFAULT_TOPIC = 'general'

export const ENQUIRY_TOPICS = Object.freeze([
  { code: 'general', label: 'General enquiry', kind: 'CONTACT' },
  { code: 'cdmo', label: 'CDMO / contract manufacturing', kind: 'CDMO' },
  { code: 'catalogue', label: 'Product catalogue & pricing', kind: 'CATALOG' },
  { code: 'quality', label: 'Quality assurance & GMP', kind: 'CONTACT' },
  { code: 'laboratory', label: 'Quality control & laboratory', kind: 'CONTACT' },
  { code: 'production', label: 'Production', kind: 'CONTACT' },
  { code: 'delivery', label: 'Orders & delivery', kind: 'CONTACT' },
  { code: 'facilities', label: 'Facilities & equipment', kind: 'CONTACT' },
])

const byCode = new Map(ENQUIRY_TOPICS.map((topic) => [topic.code, topic]))
const byKind = { CDMO: 'cdmo', CATALOG: 'catalogue' }

/** Resolve a submitted topic, or the older `kind` field, to a known topic. */
export function resolveTopic(code, kind) {
  return byCode.get(code) || byCode.get(byKind[kind]) || byCode.get(DEFAULT_TOPIC)
}

export function topicLabel(code) {
  if (code === SAFETY_TOPIC.code) return SAFETY_TOPIC.label
  return byCode.get(code)?.label || byCode.get(DEFAULT_TOPIC).label
}
