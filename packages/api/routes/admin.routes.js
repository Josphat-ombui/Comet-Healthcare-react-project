// Admin endpoints — everything here is ADMIN-only (see index.js mounting).
// Gives the admin shell a real read/manage surface for appointments, inquiries
// and a stats overview.

import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { requireRole } from '../lib/auth.js'
import { appointmentStatusSchema, inquiryListSchema, mailboxCreateSchema, mailboxUpdateSchema, mailboxCodeSchema, topicOwnerSchema, oversightSchema, documentGenerateSchema, documentPatchSchema, companyProfileSchema, siteDraftSchema, siteRevisionSchema } from '../lib/validation.js'
import { hasOversight, listForAdmin } from '../lib/enquiries.js'
import { confirmMailbox, createMailbox, inviteHolder, listMailboxes, listOversight, setOversight, setTopicOwner, updateMailbox } from '../lib/mailboxes.js'
import { deliverDue, retryDelivery } from '../lib/email-queue.js'
import { mailConfigured } from '../lib/mailer.js'
import { changeBookingStatus } from '../lib/bookings.js'
import { addDays, localIsoDay } from '../lib/slots.js'
import { DOCUMENT_KINDS, getCompanyProfile, upsertCompanyProfile, nextDocumentNumber, computeLine, computeTotals, toPublicDocument } from '../lib/documents.js'
import { getEditorState, getVersion, listVersions, publishDraft, saveDraft } from '../lib/content.js'
import { deletePhoto, listPhotos, MAX_PHOTO_BYTES, savePhoto, saveSmallPhoto } from '../lib/media.js'
import express from 'express'

export const adminRouter = Router()
adminRouter.use(requireRole('ADMIN'))

// GET /api/admin/stats
adminRouter.get('/stats', async (_req, res) => {
  const [appointments, inquiries, users, providers, documents] = await Promise.all([
    prisma.appointment.count(),
    prisma.inquiry.count(),
    prisma.user.count(),
    prisma.provider.count({ where: { active: true } }),
    prisma.businessDocument.count(),
  ])
  const [byStatus, byInquiryStatus, upcoming] = await Promise.all([
    prisma.appointment.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.inquiry.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.appointment.findMany({
      where: { status: { in: ['SCHEDULED', 'CONFIRMED'] } },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      take: 5,
      select: { id: true, code: true, date: true, startTime: true, patientName: true },
    }),
  ])
  const [docsByStatus, docsByKind] = await Promise.all([
    prisma.businessDocument.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.businessDocument.groupBy({ by: ['kind'], _count: { _all: true } }),
  ])
  const appointmentsByStatus = Object.fromEntries(byStatus.map((r) => [r.status, r._count._all]))
  const inquiriesByStatus = Object.fromEntries(byInquiryStatus.map((r) => [r.status, r._count._all]))
  const documentsByStatus = Object.fromEntries(docsByStatus.map((r) => [r.status, r._count._all]))
  const documentsByKind = Object.fromEntries(docsByKind.map((r) => [r.kind, r._count._all]))

  return res.json({
    totals: { appointments, inquiries, users, providers, documents },
    appointmentsByStatus,
    inquiriesByStatus,
    documentsByStatus,
    documentsByKind,
    upcoming,
  })
})

// GET /api/admin/appointments?status=&q=&page=&pageSize=
adminRouter.get('/appointments', async (req, res) => {
  const { status = '', q = '' } = req.query
  const where = {}
  if (status) where.status = status
  if (q && String(q).trim()) {
    const term = String(q).trim()
    where.OR = [
      { patientName: { contains: term, mode: 'insensitive' } },
      { patientEmail: { contains: term, mode: 'insensitive' } },
      { code: { contains: term, mode: 'insensitive' } },
      { company: { contains: term, mode: 'insensitive' } },
    ]
  }
  const items = await prisma.appointment.findMany({
    where,
    orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
    take: 100,
    // What the client wrote to the expert is for the expert only.
    omit: { notes: true },
    include: { provider: { select: { id: true, name: true, title: true, specialty: true } } },
  })
  return res.json({ items })
})

// PATCH /api/admin/appointments/:id — set status (CONFIRM / COMPLETE / CANCEL)
adminRouter.patch('/appointments/:id', async (req, res) => {
  const { status } = appointmentStatusSchema.parse(req.body)
  const existing = await prisma.appointment.findUnique({ where: { id: req.params.id } })
  if (!existing) return res.status(404).json({ error: 'Booking not found' })
  const { notes: _private, ...item } = await changeBookingStatus(existing, status, ['client', 'staff'])
  return res.json({ item })
})

// GET /api/admin/inquiries?status=&q= — routing and delivery only. Senders and
// message text are private to the inbox holder (see lib/enquiries.js).
adminRouter.get('/inquiries', async (req, res) => {
  const items = await listForAdmin(inquiryListSchema.parse(req.query))
  await deliverDue(5)
  return res.json({ items, canOpen: hasOversight(req) })
})

// ------------------------------------------------- private inboxes and routing

adminRouter.get('/mailboxes', async (_req, res) => res.json(await listMailboxes()))

adminRouter.post('/mailboxes', async (req, res) => {
  return res.status(201).json(await createMailbox(req, mailboxCreateSchema.parse(req.body)))
})

adminRouter.patch('/mailboxes/:id', async (req, res) => {
  return res.json(await updateMailbox(req, req.params.id, mailboxUpdateSchema.parse(req.body)))
})

adminRouter.post('/mailboxes/:id/confirm', async (req, res) => {
  return res.json(await confirmMailbox(req, req.params.id, mailboxCodeSchema.parse(req.body).code))
})

adminRouter.post('/mailboxes/:id/invite', async (req, res) => res.json(await inviteHolder(req, req.params.id)))

adminRouter.put('/topics/:topic', async (req, res) => {
  return res.json(await setTopicOwner(req, req.params.topic, topicOwnerSchema.parse(req.body).mailboxId))
})

adminRouter.get('/oversight', async (_req, res) => res.json({ items: await listOversight() }))

adminRouter.put('/oversight/:userId', async (req, res) => {
  return res.json({ items: await setOversight(req, req.params.userId, oversightSchema.parse(req.body).granted) })
})

// POST /api/admin/emails/:id/retry — try a failed or waiting email again now
adminRouter.post('/emails/:id/retry', async (req, res) => {
  if (!mailConfigured()) return res.status(409).json({ error: 'Email sending is not set up yet' })
  const item = await retryDelivery(req.params.id)
  if (!item) return res.status(404).json({ error: 'Email not found' })
  return res.json({ item })
})

// GET /api/admin/users?role=
adminRouter.get('/users', async (req, res) => {
  const { role = '' } = req.query
  const where = role ? { role } : {}
  const items = await prisma.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 100,
    select: {
      id: true, email: true, firstName: true, lastName: true,
      company: true, role: true, createdAt: true,
    },
  })
  return res.json({ items })
})

// ---------------------------------------------------------------- documents

// GET /api/admin/documents?kind=&status=&q=
adminRouter.get('/documents', async (req, res) => {
  const { kind = '', status = '', q = '' } = req.query
  const where = {}
  if (kind) where.kind = kind
  if (status) where.status = status
  if (q && String(q).trim()) {
    const term = String(q).trim()
    where.OR = [
      { number: { contains: term, mode: 'insensitive' } },
      { title: { contains: term, mode: 'insensitive' } },
      { clientName: { contains: term, mode: 'insensitive' } },
      { clientCompany: { contains: term, mode: 'insensitive' } },
      { clientEmail: { contains: term, mode: 'insensitive' } },
    ]
  }
  const items = await prisma.businessDocument.findMany({
    where,
    orderBy: [{ issueDate: 'desc' }, { createdAt: 'desc' }],
    take: 200,
    include: { createdBy: { select: { id: true, firstName: true, lastName: true } } },
  })
  return res.json({ items: items.map(toPublicDocument) })
})

// POST /api/admin/documents — generate a new business document
adminRouter.post('/documents', async (req, res) => {
  const body = documentGenerateSchema.parse(req.body)
  const kindMeta = DOCUMENT_KINDS[body.kind]

  if (kindMeta.financial && (!body.items || body.items.length === 0)) {
    return res.status(400).json({ error: `A ${kindMeta.label} needs at least one line item` })
  }
  if (body.kind === 'COA' && (!body.params || body.params.length === 0)) {
    return res.status(400).json({ error: 'A Certificate of Analysis needs at least one test parameter' })
  }
  if ((body.kind === 'CDMO_SLA' || body.kind === 'NDA') && (!body.clauses || body.clauses.length === 0)) {
    return res.status(400).json({ error: 'An agreement needs at least one clause' })
  }

  const creator = await prisma.user.findUnique({ where: { id: req.auth.userId } })
  const company = await getCompanyProfile()
  const issueDate = body.issueDate || localIsoDay()
  const days = kindMeta.days
  const dueDate = body.dueDate || (days ? addDays(issueDate, days) : null)
  const validUntil = body.validUntil || (body.kind === 'QUOTATION' ? addDays(issueDate, 30) : null)
  const items = (body.items || []).map(computeLine)
  const { subtotal, tax, total } = computeTotals(items, company.taxRate)
  const number = await nextDocumentNumber(body.kind)

  const doc = await prisma.businessDocument.create({
    data: {
      number,
      kind: body.kind,
      title: body.title || kindMeta.defaultTitle,
      status: 'DRAFT',
      currency: company.currency,
      taxRate: company.taxRate,
      issueDate,
      dueDate,
      validUntil,
      clientName: body.clientName,
      clientCompany: body.clientCompany,
      clientEmail: body.clientEmail.toLowerCase(),
      clientPhone: body.clientPhone || null,
      notes: body.notes || null,
      subtotal,
      tax,
      total,
      data: { items, clauses: body.clauses || [], params: body.params || [], productInfo: body.productInfo || null },
      company,
      createdById: creator?.id,
    },
  })

  return res.status(201).json({
    document: toPublicDocument(doc),
    pdfUrl: `/api/documents/${doc.number}/pdf`,
  })
})

// PATCH /api/admin/documents/:id — issue / void / adjust dates
adminRouter.patch('/documents/:id', async (req, res) => {
  const { status, dueDate, validUntil } = documentPatchSchema.parse(req.body)
  const existing = await prisma.businessDocument.findUnique({ where: { id: req.params.id } })
  if (!existing) return res.status(404).json({ error: 'Document not found' })
  const data = {}
  if (status) data.status = status
  if (dueDate !== undefined || validUntil !== undefined) {
    data.dueDate = dueDate || null
    data.validUntil = validUntil || null
  }
  const doc = await prisma.businessDocument.update({
    where: { id: existing.id },
    data,
    include: { createdBy: { select: { id: true, firstName: true, lastName: true } } },
  })
  return res.json({ document: toPublicDocument(doc) })
})

// ----------------------------------------------------------- company profile

// GET /api/admin/company — current letterhead / template settings
adminRouter.get('/company', async (_req, res) => {
  const profile = await getCompanyProfile()
  return res.json({ company: profile })
})

// PATCH /api/admin/company — update the letterhead template
adminRouter.patch('/company', async (req, res) => {
  const body = companyProfileSchema.parse(req.body)
  const profile = await upsertCompanyProfile(body)
  return res.json({ company: profile })
})

// ------------------------------------------------------------ website editor

// GET /api/admin/content — what is live, the draft and the draft's revision.
adminRouter.get('/content', async (_req, res) => res.json(await getEditorState()))

// PUT /api/admin/content/draft — { changes, revision }. Visitors see nothing yet.
adminRouter.put('/content/draft', async (req, res) => {
  const { changes, revision } = siteDraftSchema.parse(req.body)
  return res.json(await saveDraft(changes, revision))
})

// POST /api/admin/content/publish — { revision }. Makes the draft live.
adminRouter.post('/content/publish', async (req, res) => {
  const { revision } = siteRevisionSchema.parse(req.body)
  return res.json(await publishDraft(req, revision))
})

// GET /api/admin/content/versions — published versions, newest first.
adminRouter.get('/content/versions', async (_req, res) => res.json({ items: await listVersions() }))

// GET /api/admin/content/versions/:number — one version, to load into the draft.
adminRouter.get('/content/versions/:number', async (req, res) => res.json(await getVersion(Number(req.params.number))))

// GET /api/admin/photos — every photo the website can use.
adminRouter.get('/photos', async (_req, res) => res.json({ items: await listPhotos() }))

const photoBody = express.raw({ type: 'image/*', limit: MAX_PHOTO_BYTES })

// POST /api/admin/photos?name= — the photo's bytes as the request body.
adminRouter.post('/photos', photoBody, async (req, res) =>
  res.status(201).json(await savePhoto(req.body, String(req.query.name || ''), req.auth.userId)))

// PUT /api/admin/photos/:id/small — the same photo at a smaller size.
adminRouter.put('/photos/:id/small', photoBody, async (req, res) => {
  await saveSmallPhoto(req.params.id, req.body)
  return res.json({ ok: true })
})

// DELETE /api/admin/photos/:id — refused while anything still uses the photo.
adminRouter.delete('/photos/:id', async (req, res) => {
  await deletePhoto(req.params.id)
  return res.json({ ok: true })
})
