// Helpers for the email screens: addresses, dates, replies, files and the
// cleaning of web-formatted email before it is shown.

import { api, getToken } from '../../../lib/api.js'

const UPLOAD_PART = 3 * 1024 * 1024

// ----------------------------------------------------------------- addresses

const ADDRESS = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/

/** Read "Ann <ann@x.com>; ben@x.com" into people, and return what did not fit. */
export function parsePeople(text) {
  const found = []
  const left = []
  for (const part of text.split(/[,;\n]+/).map((piece) => piece.trim()).filter(Boolean)) {
    const match = part.match(/^(.*?)\s*<([^<>]+)>$/)
    const address = (match ? match[2] : part).trim()
    if (ADDRESS.test(address)) found.push({ name: match ? match[1].replace(/^"|"$/g, '') : '', address })
    else left.push(part)
  }
  return { found, left: left.join(', ') }
}

export const samePerson = (a, b) => a.address.toLowerCase() === b.address.toLowerCase()

export const addPeople = (list, more) => more.reduce(
  (all, person) => (all.some((item) => samePerson(item, person)) ? all : [...all, person]),
  list
)

export const nameOf = (person) => person?.name || person?.address || 'Unknown sender'
export const namesOf = (list) => list.map(nameOf).join(', ')

// ----------------------------------------------------------- dates and sizes

export function shortDate(value, now = new Date()) {
  if (!value) return ''
  const date = new Date(value)
  if (date.toDateString() === now.toDateString()) return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) })
}

export const fullDate = (value) => (value ? new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '')

export function fileSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

// ------------------------------------------------------------------- content

/** The words of a web-formatted email, for quoting it in a reply. */
export function htmlToText(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('script, style, head, title').forEach((node) => node.remove())
  doc.querySelectorAll('br').forEach((node) => node.replaceWith('\n'))
  doc.querySelectorAll('p, div, tr, li, h1, h2, h3, h4, blockquote').forEach((node) => node.append('\n'))
  return doc.body.textContent.replace(/[ \t\u00a0]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
}

export const bodyText = (item) => (item.text.trim() ? item.text.trimEnd() : item.html ? htmlToText(item.html) : '')

const UNSAFE = 'script, style[src], link, meta, base, title, iframe, frame, frameset, object, embed, applet, form, input, button, select, textarea, svg, math, audio, video, template, noscript'
const REMOTE_STYLE = /url\(\s*['"]?\s*(https?:)?\/\//i
const PICTURE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp']

/**
 * Make a web-formatted email safe to show. The page it goes into also blocks
 * scripts and outside content by itself; this removes what is never wanted.
 * `pictures` maps the ids of pictures inside the email to local addresses.
 */
export function cleanHtml(html, { pictures = {}, showImages = false } = {}) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll(UNSAFE).forEach((node) => node.remove())
  const styles = [...doc.querySelectorAll('style')].map((node) => node.outerHTML).join('')
  let blocked = REMOTE_STYLE.test(styles)
  doc.body.querySelectorAll('style').forEach((node) => node.remove())
  doc.querySelectorAll('*').forEach((node) => {
    for (const { name, value } of [...node.attributes]) {
      if (name.startsWith('on') || name === 'srcset' || name === 'ping') node.removeAttribute(name)
      else if (((name === 'src' || name === 'background') && /^\s*(https?:)?\/\//i.test(value)) || (name === 'style' && REMOTE_STYLE.test(value))) {
        blocked = true
        if (!showImages) node.removeAttribute(name)
      }
    }
  })
  doc.querySelectorAll('[src]').forEach((node) => {
    const src = node.getAttribute('src').trim()
    if (/^cid:/i.test(src)) {
      const local = pictures[decodeURIComponent(src.slice(4))]
      if (local) node.setAttribute('src', local)
      else node.removeAttribute('src')
    } else if (!/^(data:image\/|https?:|\/\/)/i.test(src)) node.removeAttribute('src')
  })
  doc.querySelectorAll('a[href], area[href]').forEach((node) => {
    if (!/^\s*(https?:|mailto:|tel:)/i.test(node.getAttribute('href'))) node.removeAttribute('href')
    node.setAttribute('target', '_blank')
    node.setAttribute('rel', 'noopener noreferrer')
  })
  const policy = `default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:${showImages ? ' https: http:' : ''}`
  return {
    blocked: blocked && !showImages,
    page: `<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="referrer" content="no-referrer">`
      + '<style>html{overflow-y:hidden}body{margin:0;font:16px/1.6 Inter,system-ui,sans-serif;color:#0B1B33;overflow-wrap:anywhere}img{max-width:100%;height:auto}pre{white-space:pre-wrap}</style>'
      + `${styles}</head><body>${doc.body.innerHTML}</body></html>`,
  }
}

// ------------------------------------------------------------------- writing

const withPrefix = (prefix, subject) => (new RegExp(`^${prefix}\\s*:`, 'i').test(subject) ? subject : `${prefix}: ${subject}`)
const sign = (signature) => (signature.trim() ? `\n\n${signature.trim()}` : '')

/** `quote` is text to answer, such as a website message. It goes below the signature. */
export const newEmail = (account, { quote = '', ...start } = {}) => ({
  to: [], cc: [], bcc: [], subject: '', attachments: [], ...start, text: `${sign(account.signature)}${quote && `\n\n${quote}`}`,
})

export function replyTo(item, account, everyone) {
  const me = { address: account.address }
  const mine = item.from.some((person) => samePerson(person, me))
  const to = mine ? item.to : item.replyTo.length ? item.replyTo : item.from
  const others = everyone && !mine ? [...item.to, ...item.cc] : everyone ? item.cc : []
  const quoted = bodyText(item).split(/\r?\n/).map((line) => `> ${line}`).join('\n')
  return {
    to: addPeople([], to),
    cc: addPeople([], others).filter((person) => !samePerson(person, me) && !to.some((other) => samePerson(other, person))),
    bcc: [],
    subject: withPrefix('Re', item.subject),
    text: `${sign(account.signature)}\n\nOn ${fullDate(item.date)}, ${nameOf(item.from[0])} wrote:\n${quoted}`,
    attachments: [],
    original: { folder: item.folder, uid: item.uid, mode: 'reply' },
  }
}

const attached = (item) => item.attachments.map((file) => ({
  key: `${item.folder}/${item.uid}/${file.part}`, name: file.name, size: file.size, source: { folder: item.folder, uid: item.uid, part: file.part },
}))

export function forward(item, account) {
  const line = (label, people) => (people.length ? `\n${label}: ${people.map((person) => (person.name ? `${person.name} <${person.address}>` : person.address)).join(', ')}` : '')
  return {
    to: [], cc: [], bcc: [],
    subject: withPrefix('Fwd', item.subject),
    text: `${sign(account.signature)}\n\n---------- Forwarded message ----------${line('From', item.from)}\nDate: ${fullDate(item.date)}\nSubject: ${item.subject}${line('To', item.to)}${line('Cc', item.cc)}\n\n${bodyText(item)}`,
    attachments: attached(item),
    original: { folder: item.folder, uid: item.uid, mode: 'forward' },
  }
}

export const fromDraft = (item) => ({
  to: item.to, cc: item.cc, bcc: item.bcc, subject: item.subject, text: bodyText(item), attachments: attached(item), draft: { folder: item.folder, uid: item.uid },
})

// --------------------------------------------------------------------- files

/** Send a file in parts, because the server accepts a few megabytes at a time. */
export async function uploadFile(file, onProgress) {
  let fileId
  for (let start = 0, position = 0; start < file.size; start += UPLOAD_PART, position += 1) {
    const query = new URLSearchParams({ name: file.name.slice(-200), type: file.type || 'application/octet-stream', position, ...(fileId ? { fileId } : {}) })
    const res = await fetch(`/api/mail/uploads?${query}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}`, 'Content-Type': 'application/octet-stream' },
      body: file.slice(start, start + UPLOAD_PART),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) throw new Error(data?.error || 'The file could not be added. Please try again.')
    fileId = data.fileId
    onProgress(Math.min(1, (start + UPLOAD_PART) / file.size))
  }
  return fileId
}

async function fetchFile(item, file) {
  const query = new URLSearchParams({ folder: item.folder, uid: item.uid, part: file.part })
  const res = await fetch(`/api/mail/attachment?${query}`, { headers: { Authorization: `Bearer ${getToken()}` } })
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || 'The file could not be opened. Please try again.')
  return res.blob()
}

export async function downloadFile(item, file) {
  const url = URL.createObjectURL(await fetchFile(item, file))
  const link = Object.assign(document.createElement('a'), { href: url, download: file.name })
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export const isInlinePicture = (item, file) => Boolean(file.contentId && PICTURE_TYPES.includes(file.type) && item.html.includes(`cid:${file.contentId}`))

/** Pictures placed inside the text of an email, as local addresses. */
export async function loadPictures(item) {
  const files = item.attachments.filter((file) => isInlinePicture(item, file))
  const loaded = await Promise.allSettled(files.map(async (file) => {
    const blob = await fetchFile(item, file)
    return [file.contentId, URL.createObjectURL(new Blob([blob], { type: file.type }))]
  }))
  return Object.fromEntries(loaded.filter((entry) => entry.status === 'fulfilled').map((entry) => entry.value))
}

export const changeEmails = (folder, uids, action) => api.patch('/mail/messages', { folder, uids, action })
