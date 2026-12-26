// Pure helpers for the website content tree, shared by the browser and the API.

import { COLOURS, isColour, MAX_PROFILES } from './colours.js'
import { DEFAULT_SITE_CONTENT, EMPTY_LIST_ITEMS } from './index.js'
import { siteAddress, verificationCode } from './search.js'

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

export const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

export function getAt(tree, path) {
  return path.split('.').reduce((node, key) => (node == null ? undefined : node[key]), tree)
}

/** Copy of `tree` with the value at `path` replaced. Untouched branches are shared. */
export function setAt(tree, path, value) {
  const [head, ...rest] = Array.isArray(path) ? path : path.split('.')
  if (UNSAFE_KEYS.has(head)) return tree
  const copy = Array.isArray(tree) ? [...tree] : { ...tree }
  copy[head] = rest.length ? setAt(tree?.[head] ?? {}, rest, value) : value
  return copy
}

/** Same shape as `value`, with every text emptied. */
export function blankLike(value) {
  if (typeof value === 'string') return ''
  if (Array.isArray(value)) return []
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, blankLike(item)]))
  return value
}

const itemShapes = new Map()

/** What one entry of the list at `path` looks like, or null for an unknown list. */
export function listItemShape(path) {
  if (!itemShapes.has(path)) itemShapes.set(path, findItemShape(path))
  return itemShapes.get(path)
}

function findItemShape(path) {
  if (EMPTY_LIST_ITEMS[path]) return EMPTY_LIST_ITEMS[path]
  // Step through nested lists using their first original entry.
  const list = path.split('.').reduce(
    (node, key) => (node == null ? undefined : Array.isArray(node) && /^\d+$/.test(key) ? node[0] : node[key]),
    DEFAULT_SITE_CONTENT
  )
  if (!Array.isArray(list)) return null
  if (!list.length) return ''
  if (!isObject(list[0])) return blankLike(list[0])
  return blankLike(Object.assign({}, ...list))
}

function fill(shape, value, path) {
  if (Array.isArray(shape)) {
    if (!Array.isArray(value)) return shape
    const itemShape = listItemShape(path)
    return value
      .filter((item) => (isObject(itemShape) ? isObject(item) : typeof item === typeof itemShape))
      .map((item) => fill(itemShape, item, `${path}.0`))
  }
  if (isObject(shape)) {
    if (!isObject(value)) return shape
    return Object.fromEntries(
      Object.keys(shape).map((key) => [
        key,
        Object.hasOwn(value, key) ? fill(shape[key], value[key], path ? `${path}.${key}` : key) : shape[key],
      ])
    )
  }
  return typeof value === typeof shape ? value : shape
}

/**
 * The complete site: saved changes laid over the original content. Anything
 * unknown or of the wrong type is ignored, so a page can always render.
 */
export function resolveContent(changes) {
  return fill(DEFAULT_SITE_CONTENT, changes, '')
}

export function sameContent(a, b) {
  if (a === b) return true
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((item, i) => sameContent(item, b[i]))
  if (!isObject(a) || !isObject(b)) return false
  const keys = Object.keys(a)
  return keys.length === Object.keys(b).length && keys.every((key) => Object.hasOwn(b, key) && sameContent(a[key], b[key]))
}

/** Only the parts of `content` that differ from `base` (lists are kept whole). */
export function diffContent(content, base = DEFAULT_SITE_CONTENT) {
  const out = {}
  for (const key of Object.keys(base)) {
    if (!Object.hasOwn(content || {}, key) || sameContent(content[key], base[key])) continue
    out[key] = isObject(base[key]) && isObject(content[key]) ? diffContent(content[key], base[key]) : content[key]
  }
  return out
}

/** Every text and switch in the tree as [path, value]. */
export function contentLeaves(node, path = '') {
  if (node === null || typeof node !== 'object') return [[path, node]]
  return Object.entries(node).flatMap(([key, value]) => contentLeaves(value, path ? `${path}.${key}` : key))
}

/** Replace every text that is exactly `from` with `to`. Returns the new tree and how many changed. */
export function replaceText(tree, from, to) {
  let count = 0
  const walk = (node) => {
    if (node === from) {
      count += 1
      return to
    }
    if (Array.isArray(node)) return node.map(walk)
    if (isObject(node)) return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, walk(value)]))
    return node
  }
  const next = from ? walk(tree) : tree
  return { tree: count ? next : tree, count }
}

const IMAGE_KEYS = new Set(['image', 'secondaryImage', 'logo'])
const LINK_KEYS = new Set(['to', 'facebook', 'x', 'linkedin', 'instagram', 'youtube', 'tiktok'])
const PHOTO_URL = /^(?:\/images\/[\w./%()-]+|\/api\/content\/photos\/[\w-]+)$/
// Same-site page, section on the page, or a full web, email or phone link.
const LINK = /^(?:\/(?![/\\])[^\s\\]*|#[\w-]+|https?:\/\/[^\s]+|mailto:[^\s]+|tel:[+\d ()-]+)$/i
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const MAX_TEXT = 5000
export const MAX_ITEMS = 60

export const isSafeLink = (value) => LINK.test(value)

const SEND_BUTTONS = [
  'contact.details.sendLabel', 'products.catalogue.buttonLabel', 'safety.form.sendLabel', 'book.wizard.times.next', 'book.wizard.confirmLabel',
  'popups.chat.form.send', 'account.login.sendLabel', 'account.register.sendLabel', 'account.forgot.sendLabel', 'account.reset.sendLabel',
]

const TIME = /^(?:[01]\d|2[0-3]):[0-5]\d$/

/** What is wrong with the booking hours of a person. All empty means that they stay as they are. */
function hoursProblem({ bookingDays: days, bookingFrom: from, bookingUntil: until }) {
  if (!days && !from && !until) return ''
  if (!/^[0-6](?:,[0-6]){0,6}$/.test(days)) return 'Choose at least one day for bookings.'
  if (!TIME.test(from) || !TIME.test(until)) return 'Choose when bookings start and end.'
  return from < until ? '' : 'Bookings must end later than they start.'
}

/** Reasons the content cannot be published, as [{ path, message }]. */
export function contentProblems(content) {
  const problems = []
  const visit = (node, path) => {
    if (Array.isArray(node)) {
      if (node.length > MAX_ITEMS) problems.push({ path, message: `Use at most ${MAX_ITEMS} entries in one list.` })
      node.forEach((item, i) => visit(item, `${path}.${i}`))
      return
    }
    if (isObject(node)) {
      if (typeof node.label === 'string' && node.label.trim() && 'to' in node && !node.to) {
        problems.push({ path: `${path}.to`, message: `Choose where “${node.label}” should go.` })
      }
      if (typeof node.label === 'string' && !node.label.trim() && !('to' in node) && !/\.\d+$/.test(path)) {
        problems.push({ path: `${path}.label`, message: 'Visitors need these words to fill in the form, so they cannot be empty.' })
      }
      Object.entries(node).forEach(([key, value]) => visit(value, path ? `${path}.${key}` : key))
      return
    }
    if (typeof node !== 'string' || !node) return
    const key = path.split('.').pop()
    if (node.length > MAX_TEXT) problems.push({ path, message: 'This text is too long.' })
    if (IMAGE_KEYS.has(key) && !PHOTO_URL.test(node)) problems.push({ path, message: 'Choose a photo from your library.' })
    if (LINK_KEYS.has(key) && !isSafeLink(node)) problems.push({ path, message: 'This link does not look right. Pick a page or paste a full web address.' })
    if (key === 'email' && !EMAIL.test(node)) problems.push({ path, message: 'This email address does not look right.' })
  }
  visit(content, '')
  for (const path of ['global.brand', 'global.email', 'global.phone', 'safety.contact.email']) {
    if (!String(getAt(content, path) || '').trim()) problems.push({ path, message: 'Visitors need this to reach you, so it cannot be empty.' })
  }
  for (const path of SEND_BUTTONS) {
    if (!String(getAt(content, path) || '').trim()) problems.push({ path, message: 'This button needs words, or nobody can send the form.' })
  }
  for (const engine of ['google', 'bing']) {
    const value = content.search[engine]
    if (value.trim() && !verificationCode(value)) problems.push({ path: `search.${engine}`, message: 'Paste the code, or the whole tag, exactly as the search engine shows it.' })
  }
  if (content.search.address.trim() && !siteAddress(content.search.address)) {
    problems.push({ path: 'search.address', message: 'Write the full address, starting with https://, for example https://www.comethealthcares.com.' })
  }
  const { profiles } = content.look
  if (profiles.length > MAX_PROFILES) problems.push({ path: 'look.profiles', message: `Keep at most ${MAX_PROFILES} colour profiles.` })
  profiles.forEach((profile, i) => {
    if (!profile.name.trim()) problems.push({ path: `look.profiles.${i}.name`, message: 'Give these colours a name.' })
    for (const { key } of COLOURS) {
      if (profile[key] && !isColour(profile[key])) problems.push({ path: `look.profiles.${i}.${key}`, message: 'This is not a colour. Pick one, or reset it.' })
    }
  })
  content.experts.profiles.items.forEach((person, i) => {
    if (!person.name.trim()) problems.push({ path: `experts.profiles.items.${i}.name`, message: 'Every person needs a name.' })
    const wrong = hoursProblem(person)
    if (wrong) problems.push({ path: `experts.profiles.items.${i}.bookingDays`, message: wrong })
  })
  return problems
}

const CLAIMS = /\bISO[\s-]?\d{4,5}|HAZMAT|\b(?:c?GMP|PPB|WHO|FDA)[\s-]+(?:certified|compliant|approved|accredited|licen[sc]ed|registered|aligned)|\b(?:certified|licen[sc]ed|approved|accredited|registered) by\b/i

/** Certificates and approvals the company has said it does not hold. The editor warns about them. */
export function unsupportedClaims(content) {
  return contentLeaves(content)
    .filter(([, value]) => typeof value === 'string' && CLAIMS.test(value))
    .map(([path, value]) => ({ path, value }))
}
