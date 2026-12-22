// The signed-in staff member's own email. Every route opens that person's
// mailbox only; administrators have no way into anyone else's.

import express, { Router } from 'express'
import { pipeline } from 'node:stream/promises'
import { requireAuth } from '../lib/auth.js'
import { recordRequestAudit } from '../lib/audit.js'
import { mailActionSchema, mailComposeSchema, mailConnectSchema, mailDraftSchema, mailListSchema, mailMessageSchema, mailPartSchema, mailSettingsSchema, mailUploadSchema } from '../lib/validation.js'
import {
  changeMessages, connectAccount, describeAccount, disconnectAccount, listMessages, openMessage,
  removeUpload, saveDraft, saveUpload, sendMessage, streamAttachment, updateSettings,
} from '../lib/webmail.js'
import { rateLimit } from '../lib/util.js'

export const mailRouter = Router()

const perPerson = (req) => req.auth.userId

mailRouter.use(requireAuth, (req, res, next) => {
  if (req.auth.role === 'PATIENT') return res.status(403).json({ error: 'Email is for Comet staff' })
  res.set('Cache-Control', 'private, no-store')
  return next()
}, rateLimit({ windowMs: 60_000, max: 150, keyOf: perPerson }))

const audit = (req, action) => recordRequestAudit(req, { action, resourceType: 'MailAccount', resourceId: req.auth.userId })

// GET /api/mail — the mailbox address, whether it is connected, and colleagues to write to
mailRouter.get('/', async (req, res) => res.json(await describeAccount(req.auth.userId)))

// PUT /api/mail/connection — { password } of the person's own mailbox
mailRouter.put('/connection', rateLimit({ windowMs: 10 * 60_000, max: 8, keyOf: perPerson }), async (req, res) => {
  await connectAccount(req.auth.userId, mailConnectSchema.parse(req.body).password)
  await audit(req, 'MAILBOX_CONNECTED')
  return res.json(await describeAccount(req.auth.userId))
})

mailRouter.delete('/connection', async (req, res) => {
  await disconnectAccount(req.auth.userId)
  await audit(req, 'MAILBOX_DISCONNECTED')
  return res.json(await describeAccount(req.auth.userId))
})

mailRouter.patch('/settings', async (req, res) => {
  await updateSettings(req.auth.userId, mailSettingsSchema.parse(req.body))
  return res.json(await describeAccount(req.auth.userId))
})

// POST /api/mail/list — { folder?, page?, q?, show?: unread|starred }. The search
// words are sent in the body so that they never appear in a server log.
mailRouter.post('/list', async (req, res) => res.json(await listMessages(req.auth.userId, mailListSchema.parse(req.body))))

// PATCH /api/mail/messages — { folder, uids, action }
mailRouter.patch('/messages', async (req, res) => {
  await changeMessages(req.auth.userId, mailActionSchema.parse(req.body))
  return res.json({ ok: true })
})

// GET /api/mail/message?folder=&uid= — opens it and marks it read
mailRouter.get('/message', async (req, res) => res.json({ item: await openMessage(req.auth.userId, mailMessageSchema.parse(req.query)) }))

// GET /api/mail/attachment?folder=&uid=&part=
mailRouter.get('/attachment', async (req, res) => {
  await streamAttachment(req.auth.userId, mailPartSchema.parse(req.query), async (file, content) => {
    res.set({
      // Always a download, so a file from outside never runs on this website.
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      'X-Content-Type-Options': 'nosniff',
    })
    await pipeline(content, res)
  })
})

// POST /api/mail/uploads?name=&type=&position=&fileId= — one part of a file, as raw bytes
mailRouter.post('/uploads', express.raw({ type: 'application/octet-stream', limit: '4mb' }), async (req, res) => {
  if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'This file is empty' })
  return res.status(201).json(await saveUpload(req.auth.userId, mailUploadSchema.parse(req.query), req.body))
})

mailRouter.delete('/uploads/:fileId', async (req, res) => {
  await removeUpload(req.auth.userId, req.params.fileId)
  return res.json({ ok: true })
})

// PUT /api/mail/draft — saves in the mailbox's own Drafts folder
mailRouter.put('/draft', async (req, res) => res.json({ item: await saveDraft(req.auth.userId, mailDraftSchema.parse(req.body)) }))

mailRouter.post('/send', rateLimit({ windowMs: 10 * 60_000, max: 40, keyOf: perPerson }), async (req, res) => {
  return res.json(await sendMessage(req.auth.userId, mailComposeSchema.parse(req.body)))
})
