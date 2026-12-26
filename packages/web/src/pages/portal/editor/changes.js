// Plain-language list of what differs between two versions of the website.

import { contentLeaves, getAt, isObject, replaceText, sameContent } from '../../../content/model.js'
import { COLOURS } from '../../../content/colours.js'
import { themeName } from '../../../lib/theme.js'
import { describePath, fieldChoices, fieldLabel, findPlace, isHiddenField } from './places.js'

const QUIET_KEYS = new Set(['icon', 'to', 'focus', 'slug', 'specialist', 'person', 'image', 'secondaryImage', 'logo'])
const keyOf = (path) => path.split('.').pop()

function walk(before, after, path, out) {
  if (sameContent(before, after)) return
  if (Array.isArray(after)) {
    if (before.length !== after.length) {
      const difference = after.length - before.length
      out.push({ path, text: difference > 0 ? `${difference} added` : `${-difference} removed` })
      return
    }
    if (after.every((item) => before.some((other) => sameContent(item, other)))) {
      out.push({ path, text: 'New order' })
      return
    }
    after.forEach((item, i) => walk(before[i], item, `${path}.${i}`, out))
    return
  }
  if (isObject(after)) {
    Object.keys(after).forEach((key) => walk(before[key], after[key], path ? `${path}.${key}` : key, out))
    return
  }
  const key = keyOf(path)
  if (typeof after === 'boolean') out.push({ path, text: after ? 'Turned on' : 'Turned off' })
  else if (/image|logo/i.test(key) && !/alt/i.test(key)) out.push({ path, photo: after, text: after ? 'New photo' : 'Photo removed' })
  else if (fieldChoices(path)) out.push({ path, before: fieldChoices(path)[before] || '', after: fieldChoices(path)[after] || '' })
  else if (key === 'bookingDays') out.push({ path, text: after ? 'Booking hours changed' : 'Booking hours left as they were' })
  else if (/^booking(?:From|Until)$/.test(key)) out.push({ path, before, after })
  else if (QUIET_KEYS.has(key)) out.push({ path, text: `${fieldLabel(path)} changed` })
  else out.push({ path, before, after })
}

/** Colour profiles are compared by id, because their place in the list can change. */
function lookChanges(before, after) {
  const add = (where, rest) => ({ path: '', where, ...rest })
  const [old, now] = [before, after].map((look) => new Map(look.profiles.map((profile) => [profile.id, profile])))
  const out = []
  if (before.theme !== after.theme) out.push(add('Colours of the website', { before: themeName(before, before.theme), after: themeName(after, after.theme) }))
  for (const [id, profile] of now) {
    const was = old.get(id)
    if (!was) { out.push(add(profile.name, { text: 'New colour profile' })); continue }
    if (was.name !== profile.name) out.push(add('Name of a colour profile', { before: was.name, after: profile.name }))
    const changed = COLOURS.filter(({ key }) => was[key] !== profile[key]).map(({ name }) => name)
    if (changed.length) out.push(add(profile.name, { text: `Changed: ${changed.join(', ')}` }))
  }
  for (const [id, profile] of old) if (!now.has(id)) out.push(add(profile.name, { text: 'Colour profile deleted' }))
  return out
}

/** Changes grouped by place: [{ place, items: [{ path, where, text | before+after }] }]. */
export function listChanges(before, after) {
  const out = []
  for (const key of Object.keys(after)) if (key !== 'layout' && key !== 'look') walk(before[key], after[key], key, out)
  const groups = new Map()
  const add = (place, item) => groups.set(place, [...(groups.get(place) || []), item])

  for (const item of out) {
    const { place, section, field } = describePath(item.path)
    add(place, { ...item, where: [section, field].filter(Boolean).join(', ') })
  }
  lookChanges(before.look, after.look).forEach((item) => add(findPlace('look').label, item))
  for (const [id, layout] of Object.entries(after.layout)) {
    const old = before.layout[id]
    const place = findPlace(id)
    const name = (sectionId) => place.sections.find((item) => item.id === sectionId)?.label || sectionId
    layout.hidden.filter((item) => !old.hidden.includes(item)).forEach((item) => add(place.label, { path: '', where: name(item), text: 'Hidden' }))
    old.hidden.filter((item) => !layout.hidden.includes(item)).forEach((item) => add(place.label, { path: '', where: name(item), text: 'Shown again' }))
    if (!sameContent(layout.order, old.order)) add(place.label, { path: '', where: 'Sections', text: 'New order' })
  }
  return [...groups].map(([place, items]) => ({ place, items }))
}

// ------------------------------------------------------- keeping details equal

/**
 * After a contact detail is changed in one place, make the same change wherever
 * the old one is still shown.
 * Returns the new content and how many other places changed.
 */
export function carryOver(content, path, before) {
  const after = getAt(content, path)
  const unchanged = { content, count: 0 }
  if (typeof before !== 'string' || !before || !after || before === after) return unchanged

  if (/^global\.(brand|legalName|email|phone|whatsapp|address)$/.test(path)) {
    const { tree, count } = replaceText(content, before, after)
    return { content: tree, count }
  }

  return unchanged
}

// --------------------------------------------------------------------- search

const NOT_WORDS = new Set(['bookingDays', 'bookingFrom', 'bookingUntil', 'to', 'icon', 'focus', 'slug', 'specialist', 'person', 'image', 'secondaryImage', 'logo'])

const isWords = (path) => !isHiddenField(path) && !NOT_WORDS.has(keyOf(path)) && !path.startsWith('look.') && !fieldChoices(path)

/** Every place whose words contain `term`. */
export function findWords(content, term) {
  const needle = term.trim().toLowerCase()
  if (needle.length < 2) return []
  return contentLeaves(content)
    .filter(([path, value]) => typeof value === 'string' && !path.startsWith('layout.') && isWords(path) && value.toLowerCase().includes(needle))
    .map(([path, value]) => ({ path, value }))
}

const squash = (text) => String(text).replace(/\s+/g, ' ').trim()

/**
 * The field behind something clicked in the preview. `texts` goes from the
 * clicked word outwards; `src` and `alt` belong to a photo. The clicked section is
 * searched first because the same words can appear in several places.
 */
export function matchClick(content, sectionPath, { texts = [], src = '', alt = '' }) {
  const leaves = contentLeaves(content).filter(([path, value]) => typeof value === 'string' && value && !path.startsWith('layout.'))
  const inside = leaves.filter(([path]) => path.startsWith(`${sectionPath}.`))
  const shared = leaves.filter(([path]) => /^(?:global|experts\.profiles|products\.range)\./.test(path))
  const isPhoto = ([path]) => /image|logo/i.test(keyOf(path)) && !/alt/i.test(keyOf(path))
  const words = ([path]) => isWords(path)
  for (const pool of [inside, shared, leaves]) {
    if (src) {
      // The same photo can be used twice in one section, with other words.
      const photos = pool.filter((leaf) => isPhoto(leaf) && leaf[1] === src)
      const holder = ([path]) => getAt(content, path.slice(0, path.lastIndexOf('.')))
      const photo = photos.find((leaf) => alt && [holder(leaf).alt, holder(leaf).imageAlt, holder(leaf).name].includes(alt)) || photos[0]
      if (photo) return photo[0]
      continue
    }
    for (const text of texts) {
      const wanted = squash(text).toLowerCase()
      const found = pool.find((leaf) => words(leaf) && squash(leaf[1]).toLowerCase() === wanted)
      if (found) return found[0]
    }
    // Titles made of two fields, or words with something added around them.
    const all = squash(texts[0] || '').toLowerCase()
    const [part] = pool
      .filter((leaf) => words(leaf) && leaf[1].trim().length > 2 && all.includes(squash(leaf[1]).toLowerCase()))
      .sort((a, b) => b[1].length - a[1].length)
    if (part && pool === inside) return part[0]
  }
  return null
}
