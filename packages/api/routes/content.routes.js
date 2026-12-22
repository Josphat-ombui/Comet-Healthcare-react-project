// Public website content: what visitors see, uploaded photos, testimonials.

import { Router } from 'express'
import { getPublished } from '../lib/content.js'
import { readPhoto } from '../lib/media.js'
import { prisma } from '../lib/prisma.js'

export const contentRouter = Router()

// GET /api/content/testimonials — only approved testimonials, newest first.
contentRouter.get('/testimonials', async (_req, res) => {
  const items = await prisma.testimonial.findMany({
    where: { approved: true },
    orderBy: { createdAt: 'desc' },
    take: 20,
    select: { id: true, name: true, role: true, quote: true, rating: true },
  })
  return res.json({ items })
})

// GET /api/content/site — edits to lay over the original content in the pages.
// The CDN answers at once from its copy and refreshes it in the background, so
// the website never waits for a sleeping database.
contentRouter.get('/site', async (req, res) => {
  const published = await getPublished()
  res.set('Cache-Control', req.headers.authorization
    ? 'private, no-store'
    : 'public, max-age=0, s-maxage=15, stale-while-revalidate=86400')
  return res.json(published)
})

// GET /api/content/photos/:id?size=small — an uploaded photo. A photo never
// changes after upload, so browsers and the CDN can keep it. Mounted ahead of
// the rate limiter because one page can show many photos.
export const photoRouter = Router()
photoRouter.get('/:id', async (req, res) => {
  const photo = await readPhoto(req.params.id, req.query.size === 'small')
  if (!photo) return res.status(404).json({ error: 'Photo not found' })
  res.set({
    'Content-Type': photo.type,
    'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
    'Content-Security-Policy': "default-src 'none'",
    'X-Content-Type-Options': 'nosniff',
  })
  return res.end(Buffer.from(photo.data))
})
