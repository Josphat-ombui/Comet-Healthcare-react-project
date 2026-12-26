// Website content for the public pages and the website editor.
//
// The original content lives in code (packages/web/src/content). The database
// keeps only what differs from it:
//   Setting "website"        what visitors see  { changes, number, publishedAt }
//   Setting "website_draft"  work in progress   { changes, revision, savedAt }
//   SiteVersion              every published state, to go back to

import { DEFAULT_SITE_CONTENT, PAGE_KEYS } from '../../web/src/content/index.js'
import {
  contentProblems, diffContent, resolveContent, sameContent,
} from '../../web/src/content/model.js'
import { recordRequestAudit } from './audit.js'
import { db, inScopedTransaction } from './tenant.js'
import { HttpError, isUniqueViolation, slugify } from './util.js'

export { DEFAULT_SITE_CONTENT, resolveContent }

const LIVE = 'website'
const DRAFT = 'website_draft'
const VERSIONS_KEPT = 50
// Booking hours of a person added in the editor.
const WORKING_DAYS = [1, 2, 3, 4, 5]
const WORKING_HOURS = { startTime: '09:00', endTime: '16:00', slotMinutes: 30 }

const read = async (client, key) => (await client.setting.findUnique({ where: { key } }))?.value

const readLive = async (client = db) => (await read(client, LIVE)) || { changes: {}, number: 0, publishedAt: null }

/** What visitors see, as differences from the original content. */
export async function getPublished() {
  const { changes, number } = await readLive()
  return { changes, version: number }
}

/** What visitors see, complete. */
export const getSiteContent = async () => resolveContent((await readLive()).changes)

/** Drop unknown fields and anything equal to the original. */
const tidy = (changes) => diffContent(resolveContent(changes))

export async function getEditorState() {
  const [live, draft] = await Promise.all([readLive(), read(db, DRAFT)])
  return {
    published: live.changes,
    version: live.number,
    publishedAt: live.publishedAt,
    draft: draft?.changes ?? live.changes,
    revision: draft?.revision ?? 0,
    savedAt: draft?.savedAt ?? null,
  }
}

/**
 * Store the draft if nobody saved since `revision`. Two people editing at once,
 * or two open tabs, can therefore never overwrite each other silently.
 */
async function writeDraft(client, changes, revision) {
  const value = { changes, revision: revision + 1, savedAt: new Date().toISOString() }
  const saved = await client.setting.updateMany({
    where: { key: DRAFT, value: { path: ['revision'], equals: revision } },
    data: { value },
  })
  if (!saved.count) {
    if (revision !== 0) throw conflict()
    try {
      await client.setting.create({ data: { key: DRAFT, value } })
    } catch (error) {
      throw isUniqueViolation(error) ? conflict() : error
    }
  }
  return { revision: value.revision, savedAt: value.savedAt }
}

const conflict = () => new HttpError(409, 'The website was edited in another window. Reload the editor to see the latest changes.')

export const saveDraft = (changes, revision) => inScopedTransaction((tx) => writeDraft(tx, tidy(changes), revision))

/** Which parts of the website differ between two sets of changes. */
export function changedParts(before, after) {
  const [a, b] = [resolveContent(before), resolveContent(after)]
  return Object.keys(DEFAULT_SITE_CONTENT).filter((key) =>
    key !== 'layout' && !(sameContent(a[key], b[key]) && (!PAGE_KEYS.includes(key) || sameContent(a.layout[key], b.layout[key]))))
}

/** Give people added in the editor a web address of their own. */
function nameNewPeople(content) {
  const { items } = content.experts.profiles
  const taken = new Set(items.map((person) => person.slug).filter(Boolean))
  const named = items.map((person) => {
    if (person.slug) return person
    const base = slugify(person.name) || 'person'
    let slug = base
    for (let n = 2; taken.has(slug); n += 1) slug = `${base}-${n}`
    taken.add(slug)
    return { ...person, slug }
  })
  return { ...content, experts: { ...content.experts, profiles: { ...content.experts.profiles, items: named } } }
}

/** New booking hours for a person. Bookings that were already made are kept. */
async function replaceHours(tx, slug, { days, startTime, endTime }) {
  const provider = await tx.provider.findFirst({ where: { slug }, select: { id: true, schedules: { select: { slotMinutes: true }, take: 1 } } })
  const slotMinutes = provider.schedules[0]?.slotMinutes || WORKING_HOURS.slotMinutes
  await tx.providerSchedule.deleteMany({ where: { providerId: provider.id } })
  await tx.providerSchedule.createMany({ data: days.map((dayOfWeek) => ({ providerId: provider.id, dayOfWeek, startTime, endTime, slotMinutes })) })
}

/**
 * Keep the booking system in step with the published people. Message
 * inboxes and their addresses are never touched: those are managed, and
 * confirmed by email, under Inboxes.
 */
async function syncProviders(tx, before, after) {
  const people = after.experts.profiles.items
  const hoursOf = (person) => person?.bookingDays && {
    days: person.bookingDays.split(',').map(Number), startTime: person.bookingFrom, endTime: person.bookingUntil,
  }
  const wholeNumber = (value) => Math.max(0, Math.round(Number(value)) || 0)
  for (const person of people) {
    const data = {
      name: person.name,
      title: person.title,
      specialty: person.specialty,
      location: person.location,
      bio: person.bio,
      image: person.image,
      yearsExperience: wholeNumber(person.yearsExperience),
      active: person.visible,
    }
    const { count } = await tx.provider.updateMany({ where: { slug: person.slug }, data })
    const hours = hoursOf(person)
    if (count) {
      const old = before.experts.profiles.items.find((item) => item.slug === person.slug)
      if (hours && !sameContent(hours, hoursOf(old))) await replaceHours(tx, person.slug, hours)
      continue
    }
    const { days, ...times } = hours || { days: WORKING_DAYS }
    await tx.provider.create({
      data: {
        ...data,
        slug: person.slug,
        phone: person.phone || null,
        rating: 0,
        schedules: { create: days.map((dayOfWeek) => ({ dayOfWeek, ...WORKING_HOURS, ...times })) },
      },
    })
  }
  const kept = new Set(people.map((person) => person.slug))
  const removed = before.experts.profiles.items.map((person) => person.slug).filter((slug) => !kept.has(slug))
  if (removed.length) await tx.provider.updateMany({ where: { slug: { in: removed } }, data: { active: false } })
}

/** Uploaded photos that no longer exist would show as gaps, so check first. */
async function missingPhotos(tx, content) {
  const ids = [...uploadedPhotoIds(content)]
  if (!ids.length) return []
  const found = await tx.sitePhoto.findMany({ where: { id: { in: ids } }, select: { id: true } })
  return ids.filter((id) => !found.some((photo) => photo.id === id))
}

export const uploadedPhotoIds = (value) =>
  new Set([...JSON.stringify(value).matchAll(/\/api\/content\/photos\/([\w-]+)/g)].map((match) => match[1]))

/** Make the saved draft the live website. */
export async function publishDraft(req, revision) {
  const result = await inScopedTransaction(async (tx) => {
    const draft = await read(tx, DRAFT)
    if (!draft || draft.revision !== revision) throw conflict()
    const live = await readLive(tx)

    const content = nameNewPeople(resolveContent(draft.changes))
    const problems = contentProblems(content)
    const changes = diffContent(content)
    if ((await missingPhotos(tx, changes)).length) {
      problems.push({ path: '', message: 'A photo you used was deleted from the library. Choose another one.' })
    }
    if (problems.length) throw Object.assign(new HttpError(422, problems[0].message), { issues: problems })
    if (sameContent(tidy(live.changes), changes)) throw new HttpError(409, 'There is nothing new to publish.')

    const summary = changedParts(live.changes, changes)
    const newest = await tx.siteVersion.findFirst({ orderBy: { number: 'desc' }, select: { number: true } })
    // Keep the starting point too, so the very first change can be undone.
    if (!newest) await tx.siteVersion.create({ data: { number: 0, changes: live.changes, summary: [] } })
    const number = (newest?.number ?? 0) + 1
    await tx.siteVersion.create({ data: { number, changes, summary, publishedById: req.auth.userId } })
    await tx.siteVersion.deleteMany({ where: { number: { gt: 0, lte: number - VERSIONS_KEPT } } })

    const value = { changes, number, publishedAt: new Date().toISOString() }
    await tx.setting.upsert({ where: { key: LIVE }, update: { value }, create: { key: LIVE, value } })
    const saved = await writeDraft(tx, changes, revision)
    if (summary.includes('experts')) await syncProviders(tx, resolveContent(live.changes), content)
    return { changes, version: number, publishedAt: value.publishedAt, summary, ...saved }
  }).catch((error) => {
    throw isUniqueViolation(error) ? conflict() : error
  })
  await recordRequestAudit(req, {
    action: 'WEBSITE_PUBLISHED',
    resourceType: 'Website',
    resourceId: result.version,
    metadata: { parts: result.summary },
  })
  return result
}

export async function listVersions() {
  const items = await db.siteVersion.findMany({
    orderBy: { number: 'desc' },
    select: { number: true, summary: true, createdAt: true, publishedBy: { select: { firstName: true, lastName: true } } },
  })
  return items.map(({ publishedBy, ...item }) => ({
    ...item,
    author: publishedBy ? `${publishedBy.firstName} ${publishedBy.lastName}`.trim() : null,
  }))
}

export async function getVersion(number) {
  const version = Number.isInteger(number) && (await db.siteVersion.findFirst({ where: { number }, select: { number: true, changes: true } }))
  if (!version) throw new HttpError(404, 'That version no longer exists')
  return version
}
