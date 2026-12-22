// Appointment (consultation) booking: create, list mine, cancel, reschedule.

import { Router } from 'express'
import { db } from '../lib/tenant.js'
import { requireAuth } from '../lib/auth.js'
import { appointmentStatusSchema, bookSchema, rescheduleSchema, cancelSchema } from '../lib/validation.js'
import { generateSlots, localIsoDay, timeToMinutes, minutesToTime } from '../lib/slots.js'
import { genBookingCode, HttpError, isUniqueViolation, rateLimit } from '../lib/util.js'
import { queueBookingEmails } from '../lib/email-queue.js'
import { changeBookingStatus } from '../lib/bookings.js'
import { heldInboxes } from '../lib/enquiries.js'

export const appointmentRouter = Router()

// Stops one address from filling an expert's calendar.
const MAX_OPEN_BOOKINGS = 5

// The database's unique slot index is the final word when two people submit the
// same time at once and both pass the availability check.
function slotTaken(error) {
  if (isUniqueViolation(error)) {
    throw new HttpError(409, 'That time has just been taken. Please pick another slot.')
  }
  throw error
}

function toPublicAppointment(a) {
  return {
    id: a.id,
    code: a.code,
    status: a.status,
    date: a.date,
    startTime: a.startTime,
    endTime: a.endTime,
    type: a.type,
    notes: a.notes,
    company: a.company ?? null,
    patientName: a.patientName,
    patientEmail: a.patientEmail,
    patientPhone: a.patientPhone ?? null,
    provider: a.provider
      ? {
          id: a.provider.id,
          slug: a.provider.slug,
          name: a.provider.name,
          title: a.provider.title,
          specialty: a.provider.specialty,
          location: a.provider.location,
        }
      : null,
    createdAt: a.createdAt,
  }
}

/** Rebuild { endTime, available } for a proposed slot; returns null if blocked. */
async function assertSlotAvailable(providerId, date, startTime) {
  const provider = await db.provider.findFirst({
    where: { id: providerId },
    include: {
      schedules: { where: { dayOfWeek: new Date(`${date}T00:00:00`).getDay() } },
      appointments: { where: { date, status: { in: ['SCHEDULED', 'CONFIRMED'] } } },
    },
  })
  const schedule = provider?.schedules[0]
  if (!provider || !schedule) return null

  const slotLen = schedule.slotMinutes || 30
  const slots = generateSlots({ schedule, date, existing: provider.appointments })
  const match = slots.find((s) => s.start === startTime)
  if (!match || !match.available) return null

  return { endTime: minutesToTime(timeToMinutes(startTime) + slotLen) }
}

// POST /api/appointments — book a consultation. Auth optional; if a client is
// signed in, req.auth links the booking to the account.
appointmentRouter.post('/', rateLimit({ windowMs: 10 * 60_000, max: 10 }), async (req, res) => {
  const body = bookSchema.parse(req.body)

  const provider = await db.provider.findFirst({
    where: { slug: body.providerSlug, active: true },
  })
  if (!provider) {
    return res.status(404).json({ error: 'Profile not found' })
  }

  const held = await db.appointment.count({
    where: { patientEmail: body.patientEmail.toLowerCase(), status: { in: ['SCHEDULED', 'CONFIRMED'] }, date: { gte: localIsoDay() } },
  })
  if (held >= MAX_OPEN_BOOKINGS) {
    return res.status(429).json({ error: 'This email address already has several upcoming consultations. Please contact us to arrange more.' })
  }

  const slot = await assertSlotAvailable(provider.id, body.date, body.startTime)
  if (!slot) {
    return res.status(409).json({ error: 'That time has just been taken. Please pick another slot.' })
  }

  const appointment = await db.appointment.create({
    data: {
      code: genBookingCode(),
      patientId: req.auth?.userId ?? null,
      patientName: body.patientName,
      patientEmail: body.patientEmail.toLowerCase(),
      patientPhone: body.patientPhone || null,
      company: body.company || null,
      providerId: provider.id,
      date: body.date,
      startTime: body.startTime,
      endTime: slot.endTime,
      type: body.type,
      notes: body.notes || null,
      status: 'SCHEDULED',
    },
    include: { provider: true },
  }).catch(slotTaken)

  const { emailed } = await queueBookingEmails(appointment, 'BOOKED')

  return res.status(201).json({ appointment: toPublicAppointment(appointment), emailed })
})

// GET /api/appointments/mine
appointmentRouter.get('/mine', requireAuth, async (req, res) => {
  const items = await db.appointment.findMany({
    where: { patientId: req.auth.userId },
    orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    include: { provider: true },
  })
  return res.json({ items: items.map(toPublicAppointment) })
})

/** Bookings with the expert whose private inbox this account holds. */
async function assignedWhere(userId) {
  const inboxes = (await heldInboxes(userId)).filter((inbox) => inbox.providerId)
  return inboxes.length && {
    OR: inboxes.map((inbox) => ({
      providerId: inbox.providerId,
      ...(inbox.historyFrom ? { createdAt: { gte: inbox.historyFrom } } : {}),
    })),
  }
}

// GET /api/appointments/assigned — the signed-in expert's own consultations
appointmentRouter.get('/assigned', requireAuth, async (req, res) => {
  const where = await assignedWhere(req.auth.userId)
  const items = where
    ? await db.appointment.findMany({ where, orderBy: [{ date: 'desc' }, { startTime: 'desc' }], take: 100, include: { provider: true } })
    : []
  return res.json({ items: items.map(toPublicAppointment) })
})

// PATCH /api/appointments/:code/status — the expert confirms, completes or cancels
appointmentRouter.patch('/:code/status', requireAuth, async (req, res) => {
  const { status } = appointmentStatusSchema.parse(req.body)
  const where = await assignedWhere(req.auth.userId)
  const appointment = where && await db.appointment.findFirst({ where: { AND: [{ code: req.params.code }, where] } })
  if (!appointment) return res.status(404).json({ error: 'Booking not found' })
  return res.json({ appointment: toPublicAppointment(await changeBookingStatus(appointment, status, ['client'])) })
})

// PATCH /api/appointments/:code — cancel or reschedule (owner or admin)
appointmentRouter.patch('/:code', requireAuth, async (req, res) => {
  const appointment = await db.appointment.findUnique({
    where: { code: req.params.code },
    include: { provider: true },
  })
  if (!appointment) {
    return res.status(404).json({ error: 'Booking not found' })
  }
  const isOwner = appointment.patientId === req.auth.userId
  const isAdmin = req.auth.role === 'ADMIN'
  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: 'You can only manage your own bookings' })
  }

  // Cancel
  if (req.body?.action === 'cancel') {
    cancelSchema.parse(req.body)
    const updated = await db.appointment.update({
      where: { id: appointment.id },
      data: { status: 'CANCELLED' },
      include: { provider: true },
    })
    await queueBookingEmails(updated, 'CANCELLED')
    return res.json({ appointment: toPublicAppointment(updated) })
  }

  // Reschedule
  const body = rescheduleSchema.parse(req.body)
  const slot = await assertSlotAvailable(appointment.providerId, body.date, body.startTime)
  if (!slot) {
    return res.status(409).json({ error: 'That time is not available. Please pick another slot.' })
  }
  const updated = await db.appointment.update({
    where: { id: appointment.id },
    data: { date: body.date, startTime: body.startTime, endTime: slot.endTime, status: 'SCHEDULED' },
    include: { provider: true },
  }).catch(slotTaken)
  await queueBookingEmails(updated, 'MOVED')
  return res.json({ appointment: toPublicAppointment(updated) })
})