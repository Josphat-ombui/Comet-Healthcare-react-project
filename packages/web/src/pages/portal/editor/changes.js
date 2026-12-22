// Plain-language list of what differs between two versions of the website.

import { contentLeaves, getAt, isObject, replaceText, sameContent, setAt } from '../../../content/model.js'
import { describePath, fieldLabel, findPlace } from './places.js'

const QUIET_KEYS = new Set(['icon', 'to', 'focus', 'slug', 'specialist', 'image', 'secondaryImage', 'logo'])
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
  else if (QUIET_KEYS.has(key)) out.push({ path, text: `${fieldLabel(path)} changed` })
  else out.push({ path, before, after })
}

/** Changes grouped by place: [{ place, items: [{ path, where, text | before+after }] }]. */
export function listChanges(before, after) {
  const out = []
  for (const key of Object.keys(after)) if (key !== 'layout') walk(before[key], after[key], key, out)
  const groups = new Map()
  const add = (place, item) => groups.set(place, [...(groups.get(place) || []), item])

  for (const item of out) {
    const { place, section, field } = describePath(item.path)
    add(place, { ...item, where: [section, field].filter(Boolean).join(', ') })
  }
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

// The same person appears in several lists.
const PEOPLE = ['experts.profiles.items', 'experts.leadership.members', 'team.members.items', 'culture.people.members']
const PERSON_KEYS = new Set(['name', 'image', 'email', 'phone'])

/**
 * After a contact detail or a person's name, photo, email or phone is changed
 * in one place, make the same change wherever the old one is still shown.
 * Returns the new content and how many other places changed.
 */
export function carryOver(content, path, before) {
  const after = getAt(content, path)
  const unchanged = { content, count: 0 }
  if (typeof before !== 'string' || !before || !after || before === after) return unchanged
  const key = keyOf(path)

  if (/^global\.(brand|legalName|email|phone|whatsapp|address)$/.test(path)) {
    const { tree, count } = replaceText(content, before, after)
    return { content: tree, count }
  }

  const list = PEOPLE.find((item) => path.startsWith(`${item}.`))
  if (!list || !PERSON_KEYS.has(key)) return unchanged
  const person = getAt(content, path.slice(0, path.lastIndexOf('.')))
  const name = key === 'name' ? before : person.name
  let next = content
  let count = 0
  for (const other of PEOPLE) {
    getAt(content, other).forEach((item, i) => {
      if (item === person || item.name !== name || item[key] !== before) return
      next = setAt(next, `${other}.${i}.${key}`, after)
      count += 1
    })
  }
  return { content: next, count }
}

// --------------------------------------------------------------------- search

const NOT_WORDS = new Set(['to', 'icon', 'focus', 'slug', 'specialist', 'image', 'secondaryImage', 'logo'])

/** Every place whose words contain `term`. */
export function findWords(content, term) {
  const needle = term.trim().toLowerCase()
  if (needle.length < 2) return []
  return contentLeaves(content)
    .filter(([path, value]) => typeof value === 'string' && !path.startsWith('layout.') && !NOT_WORDS.has(keyOf(path)) && value.toLowerCase().includes(needle))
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
  const words = ([path]) => !NOT_WORDS.has(keyOf(path))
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
