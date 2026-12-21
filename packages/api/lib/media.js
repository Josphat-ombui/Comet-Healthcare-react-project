// Photos for the website: the ones that ship with the site in
// public/images, and the ones uploaded in the website editor, which are kept
// in the database because hosted functions have no lasting disk.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DEFAULT_SITE_CONTENT } from '../../web/src/content/index.js'
import { uploadedPhotoIds } from './content.js'
import { db, inScopedTransaction } from './tenant.js'
import { HttpError } from './util.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const GALLERY_DIR = path.resolve(__dirname, '../../web/public/images/gallery')

// Hosted functions have no gallery folder; the build writes this listing
// instead (scripts/vercel-build.js) and the CDN serves the photos.
const MANIFEST = path.resolve(__dirname, '../gallery-manifest.json')

const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif'])

// Generated responsive versions are served in place of the originals; hide them
// from the photo picker so photos aren't listed twice.
const isDerivative = (name) => /-\d+\.webp$/i.test(name)

/** WebP derivative that replaces a gallery original for supporting browsers. */
export function webpForGalleryUrl(url) {
  if (typeof url !== 'string') return ''
  const match = /^\/images\/gallery\/([^/]+)\.(?:jpe?g|png)$/i.exec(url.split('?')[0])
  return match && !isDerivative(match[1])
    ? `/images/gallery/${encodeURIComponent(match[1])}-1080.webp`
    : ''
}

/** Photos in the gallery folder, by name. Returns [{ url, name }]. */
export function scanGallery() {
  return fs
    .readdirSync(GALLERY_DIR)
    .filter((name) => ALLOWED_EXT.has(path.extname(name).toLowerCase()) && !isDerivative(name))
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ url: `/images/gallery/${encodeURIComponent(name)}`, name }))
}

/** Photos outside the gallery that the original pages use, such as portraits. */
function originalPhotos() {
  const urls = JSON.stringify(DEFAULT_SITE_CONTENT).match(/\/images\/[^"]+/g)
  return [...new Set(urls)]
    .filter((url) => !url.startsWith('/images/gallery/'))
    .sort()
    .map((url) => ({ url, name: decodeURIComponent(url.split('/').pop()) }))
}

function builtInPhotos() {
  const gallery = process.env.VERCEL
    ? (fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : [])
    : scanGallery()
  return [...gallery, ...originalPhotos()]
}

// ------------------------------------------------------------------- uploads

const PHOTO_URL = '/api/content/photos/'
/** Hosted requests are limited to 4.5 MB. The editor shrinks photos far below this. */
export const MAX_PHOTO_BYTES = 4_000_000
// Leaves most of the free 1 GB database for messages, bookings and records.
const MAX_LIBRARY_BYTES = 400_000_000

/** The real type of an image, from its first bytes. */
export function imageType(buffer) {
  if (buffer.length < 12) return null
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg'
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
  if (buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP') return 'image/webp'
  return null
}

function checkedType(bytes) {
  const type = Buffer.isBuffer(bytes) ? imageType(bytes) : null
  if (!type) throw new HttpError(415, 'That file is not a photo we can use. Choose a JPG, PNG or WebP picture.')
  return type
}

const uploaded = ({ id, name, bytes, createdAt }) => ({ id, url: `${PHOTO_URL}${id}`, name, bytes, createdAt })
const LISTED = { id: true, name: true, bytes: true, createdAt: true }

/** Every photo the editor can use: uploads first, newest on top. */
export async function listPhotos() {
  const uploads = await db.sitePhoto.findMany({ orderBy: { createdAt: 'desc' }, select: LISTED })
  return [...uploads.map(uploaded), ...builtInPhotos()]
}

export async function savePhoto(bytes, name, uploadedById) {
  const contentType = checkedType(bytes)
  const { _sum } = await db.sitePhoto.aggregate({ _sum: { bytes: true } })
  if ((_sum.bytes || 0) + bytes.length > MAX_LIBRARY_BYTES) {
    throw new HttpError(409, 'Your photo library is full. Delete photos you no longer use, then try again.')
  }
  const photo = await db.sitePhoto.create({
    data: { name: name.trim().slice(0, 120) || 'Photo', contentType, bytes: bytes.length, full: bytes, uploadedById },
    select: LISTED,
  })
  return uploaded(photo)
}

/** Add the small version used on phones and in lists. */
export async function saveSmallPhoto(id, bytes) {
  const smallType = checkedType(bytes)
  const { count } = await db.sitePhoto.updateMany({
    where: { id, small: null },
    data: { small: bytes, smallType, bytes: { increment: bytes.length } },
  })
  if (!count) throw new HttpError(404, 'Photo not found')
}

export async function readPhoto(id, small) {
  const photo = await db.sitePhoto.findUnique({
    where: { id },
    select: small ? { small: true, smallType: true } : { full: true, contentType: true },
  })
  if (!photo) return null
  if (small) return photo.small ? { data: photo.small, type: photo.smallType } : readPhoto(id, false)
  return { data: photo.full, type: photo.contentType }
}

/** Delete an uploaded photo unless the website, the draft or a kept version needs it. */
export async function deletePhoto(id) {
  await inScopedTransaction(async (tx) => {
    const [settings, versions] = await Promise.all([
      tx.setting.findMany({ where: { key: { in: ['website', 'website_draft'] } } }),
      tx.siteVersion.findMany({ select: { changes: true } }),
    ])
    if (uploadedPhotoIds(settings).has(id)) {
      throw new HttpError(409, 'This photo is used on your website. Replace it there first, then delete it.')
    }
    if (uploadedPhotoIds(versions).has(id)) {
      throw new HttpError(409, 'An earlier version of your website uses this photo, so it is kept in case you go back to it.')
    }
    const { count } = await tx.sitePhoto.deleteMany({ where: { id } })
    if (!count) throw new HttpError(404, 'Photo not found')
  })
}
