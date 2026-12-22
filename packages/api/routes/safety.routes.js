// Side effects and product problems. Reports are saved for the
// pharmacovigilance inbox and read through /api/inquiries by its holder only.

import { Router } from 'express'
import { safetyReportsOpen, submitSafetyReport } from '../lib/enquiries.js'
import { rateLimit } from '../lib/util.js'
import { safetyReportSchema } from '../lib/validation.js'

export const safetyRouter = Router()

// GET /api/safety-reports — is the form open? Nothing about any report.
safetyRouter.get('/', async (_req, res) => res.json({ open: await safetyReportsOpen() }))

// POST /api/safety-reports
// A hospital can share one internet address, so the limit is higher than for messages.
safetyRouter.post('/', rateLimit({ windowMs: 10 * 60_000, max: 30 }), async (req, res) => {
  const report = safetyReportSchema.parse(req.body)
  return res.status(201).json(await submitSafetyReport(report, req.auth?.userId ?? null))
})
