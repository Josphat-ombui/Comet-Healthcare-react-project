// Scheduled work. Vercel calls these with CRON_SECRET as a bearer token.

import crypto from 'node:crypto'
import { Router } from 'express'
import { config } from '../lib/config.js'
import { deliverDue } from '../lib/email-queue.js'
import { clearOldUploads } from '../lib/webmail.js'

export const jobsRouter = Router()

function fromScheduler(req) {
  const given = Buffer.from(req.headers.authorization || '')
  const expected = Buffer.from(`Bearer ${config.cronSecret}`)
  return Boolean(config.cronSecret) && given.length === expected.length && crypto.timingSafeEqual(given, expected)
}

// GET /api/jobs/email-retry
jobsRouter.get('/email-retry', async (req, res) => {
  if (!fromScheduler(req)) return res.status(401).json({ error: 'Authentication required' })
  await clearOldUploads()
  return res.json(await deliverDue(25))
})
