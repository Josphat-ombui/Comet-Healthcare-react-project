import { sendPhoto } from '../../../lib/api.js'

// The widest photo the pages show; more would only fill the free database.
const FULL = 1600
const SMALL = 800
// Kept below the server's limit (MAX_PHOTO_BYTES in packages/api/lib/media.js).
const TARGET_BYTES = 1_000_000

function draw(bitmap, max) {
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const context = canvas.getContext('2d')
  context.imageSmoothingQuality = 'high'
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas
}

function hasTransparency(canvas) {
  const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return true
  return false
}

async function encode(canvas) {
  const toBlob = (type) => new Promise((resolve) => { canvas.toBlob(resolve, type, 0.8) })
  const webp = await toBlob('image/webp')
  // Some browsers cannot write WebP and answer with a PNG instead. That is only
  // worth its size when part of the picture is see-through, such as a logo.
  if (webp?.type === 'image/webp' || (webp && hasTransparency(canvas))) return webp
  return toBlob('image/jpeg')
}

/** Redraw a photo at most `max` pixels wide or high, as a small web file. */
async function shrink(bitmap, max) {
  const blob = await encode(draw(bitmap, max))
  return blob?.size > TARGET_BYTES && max > 400 ? shrink(bitmap, Math.round(max * 0.75)) : blob
}

/** Upload a photo from the person's device. Any size works: it is made smaller first. */
export async function uploadPhoto(file) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new Error(`“${file.name}” cannot be opened as a photo. Choose a JPG or PNG picture.`)
  }
  const [full, small] = await Promise.all([shrink(bitmap, FULL), shrink(bitmap, SMALL)])
  bitmap.close()
  const photo = await sendPhoto(`/admin/photos?name=${encodeURIComponent(file.name.replace(/\.\w+$/, ''))}`, full)
  // Without the small version the full one is shown, so a failure here is harmless.
  await sendPhoto(`/admin/photos/${photo.id}/small`, small, 'PUT').catch(() => {})
  return photo
}
