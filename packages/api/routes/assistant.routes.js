// The website assistant. Conversations are not stored; a visitor's message to a
// department is an ordinary enquiry (POST /api/inquiries).

import { Router } from 'express'
import { reply } from '../lib/assistant.js'
import { config } from '../lib/config.js'
import { getSiteContent } from '../lib/content.js'
import { HttpError, rateLimit } from '../lib/util.js'
import { chatSchema } from '../lib/validation.js'

export const assistantRouter = Router()

// POST /api/assistant — `reply` is null when no language model is set up: the
// page then answers by itself and stops asking.
assistantRouter.post('/', rateLimit({ windowMs: 60_000, max: 12 }), async (req, res) => {
  const { questions } = chatSchema.parse(req.body)
  if (!config.chat.key) return res.json({ reply: null })
  const site = await getSiteContent()
  if (!site.popups.chat.visible) throw new HttpError(404, 'The assistant is switched off')
  return res.json({ reply: await reply(site, questions) })
})
