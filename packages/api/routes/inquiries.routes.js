// Website messages: sending one, a client's own list, and the holder's private inbox.

import { Router } from 'express'
import { ENQUIRY_TOPICS } from '../../shared/src/enquiries.js'
import { db } from '../lib/tenant.js'
import { requireAuth } from '../lib/auth.js'
import { inquirySchema, inquiryStatusSchema, inquiryTransferSchema, inquiryListSchema } from '../lib/validation.js'
import { deliverDue } from '../lib/email-queue.js'
import { getInquiry, listAssigned, listRecipients, setInquiryStatus, submitInquiry, transferInquiry } from '../lib/enquiries.js'
import { rateLimit } from '../lib/util.js'

export const inquiryRouter = Router()

// GET /api/inquiries/recipients — who receives each topic (names and job titles only)
inquiryRouter.get('/recipients', async (_req, res) => res.json(await listRecipients(ENQUIRY_TOPICS)))

// POST /api/inquiries
inquiryRouter.post('/', rateLimit({ windowMs: 10 * 60_000, max: 10 }), async (req, res) => {
  const body = inquirySchema.parse(req.body)
  return res.status(201).json(await submitInquiry(body, req.auth?.userId ?? null))
})

// GET /api/inquiries?mine=1 — inquiries sent while signed in. Never matched by email:
// addresses are not verified, so that would expose other people's messages.
inquiryRouter.get('/', requireAuth, async (req, res) => {
  if (req.query.mine !== '1' && req.query.mine !== 'true') {
    return res.status(400).json({ error: 'Specify ?mine=1' })
  }
  const items = await db.inquiry.findMany({
    where: { userId: req.auth.userId, deletedAt: null },
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: {
      id: true, reference: true, kind: true, subject: true, message: true, status: true, createdAt: true,
      inbox: { select: { name: true, description: true } },
    },
  })
  return res.json({
    items: items.map(({ inbox, ...item }) => ({
      ...item,
      recipient: inbox && { name: inbox.name, title: inbox.description },
    })),
  })
})

// GET /api/inquiries/assigned — messages in the inboxes this account holds
inquiryRouter.get('/assigned', requireAuth, async (req, res) => {
  const result = await listAssigned(req.auth.userId, inquiryListSchema.parse(req.query))
  // No background worker is hosted, so opening an inbox also retries waiting email.
  if (result.inboxes.length) await deliverDue(5)
  return res.json(result)
})

inquiryRouter.get('/:id', requireAuth, async (req, res) => res.json({ item: await getInquiry(req, req.params.id) }))

inquiryRouter.patch('/:id', requireAuth, async (req, res) => {
  const { status } = inquiryStatusSchema.parse(req.body)
  return res.json({ item: await setInquiryStatus(req, req.params.id, status) })
})

inquiryRouter.post('/:id/transfer', requireAuth, async (req, res) => {
  const { recipient } = inquiryTransferSchema.parse(req.body)
  return res.json(await transferInquiry(req, req.params.id, recipient))
})
