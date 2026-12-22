import { sendPhoto } from '../../../lib/api.js'

const FULL = 2000
const SMALL = 800

/** Redraw a photo at most `max` pixels wide or high, as a small web file. */
async function shrink(bitmap, max, keepTransparent) {
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const context = canvas.getContext('2d')
  context.imageSmoothingQuality = 'high'
  const toBlob = (type) => new Promise((resolve) => { canvas.toBlob(resolve, type, 0.82) })

  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const webp = await toBlob('image/webp')
  // Some browsers cannot write WebP and answer with a PNG instead.
  if (webp?.type === 'image/webp' || (keepTransparent && webp)) return webp
  context.globalCompositeOperation = 'destination-over'
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  return toBlob('image/jpeg')
}

/** Upload a photo from the person's device. Any size works: it is made smaller first. */
export async function uploadPhoto(file) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new Error(`“${file.name}” cannot be opened as a photo. Choose a JPG or PNG picture.`)
  }
  const transparent = file.type === 'image/png'
  const [full, small] = await Promise.all([shrink(bitmap, FULL, transparent), shrink(bitmap, SMALL, transparent)])
  bitmap.close()
  const photo = await sendPhoto(`/admin/photos?name=${encodeURIComponent(file.name.replace(/\.\w+$/, ''))}`, full)
  // Without the small version the full one is shown, so a failure here is harmless.
  await sendPhoto(`/admin/photos/${photo.id}/small`, small, 'PUT').catch(() => {})
  return photo
}
