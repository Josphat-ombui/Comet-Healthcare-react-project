// Outgoing email about saved inquiries and bookings.
//
// The record is always saved first, together with one EmailDelivery row per
// email. A delivery stores no address or message text: both are read when it is
// sent, so a staff email can only go to the inbox that holds the message now.

import { topicLabel } from '../../shared/src/enquiries.js'
import { PRIORITY, FATAL_REPORT_HOURS, SAFETY_TOPIC, fatalDeadline, reportSections } from '../../shared/src/safety.js'
import { config } from './config.js'
import { mailConfigured, sendMail } from './mailer.js'
import { db } from './tenant.js'

const MINUTE = 60_000
const RETRY_DELAYS = [5, 30, 120, 360, 1440].map((minutes) => minutes * MINUTE)
export const MAX_ATTEMPTS = RETRY_DELAYS.length + 1
// Longer than one send can take, so two workers never send the same email.
const LEASE = 2 * MINUTE
// A visitor's "we received it" is confusing if it arrives days later.
const VISITOR_EMAIL_MAX_AGE = 24 * 60 * MINUTE

const HOURS_NOTE = 'East Africa Time'

/** Drop names that could turn a confirmation into someone else's advert. */
function greeting(name) {
  const clean = String(name || '').replace(/\s+/g, ' ').trim()
  return !clean || /[<>@]|:\/\/|www\.|\.[a-z]{2,}\b/i.test(clean) ? 'Hello,' : `Hi ${clean},`
}

const lines = (...items) => items.filter((item) => item !== null && item !== undefined).join('\n')

function inquiryToStaff(inquiry) {
  return {
    to: inquiry.inbox.email,
    // Replying in any mail program answers the visitor directly.
    replyTo: { name: inquiry.name, address: inquiry.email },
    subject: `New message ${inquiry.reference}: ${inquiry.subject || topicLabel(inquiry.topic)}`,
    text: lines(
      `This message was sent to you only (${inquiry.inbox.name}). Reply to this email to answer the sender directly.`,
      '',
      `Reference: ${inquiry.reference}`,
      `Topic:     ${topicLabel(inquiry.topic)}`,
      `Name:      ${inquiry.name}`,
      inquiry.company ? `Company:   ${inquiry.company}` : null,
      `Email:     ${inquiry.email}`,
      inquiry.phone ? `Phone:     ${inquiry.phone}` : null,
      '',
      inquiry.message,
      '',
      `If it belongs to a colleague, pass it on in the portal: ${config.appUrl}/portal`,
      'If it mentions a side effect or a problem with a medicine, pass it to Pharmacovigilance straight away.',
    ),
  }
}

function inquiryToVisitor(inquiry) {
  const { inbox } = inquiry
  return {
    to: inquiry.email,
    replyTo: { name: inbox.name, address: inbox.email },
    subject: `We received your message (${inquiry.reference})`,
    text: lines(
      greeting(inquiry.name),
      '',
      `Your message has reached ${inbox.name}${inbox.description ? `, ${inbox.description}` : ''} at Comet Healthcare.`,
      'Replies to this email go straight to them.',
      '',
      `Reference: ${inquiry.reference}`,
    ),
  }
}

const nairobiTime = (date) => `${new Date(date).toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Africa/Nairobi' })} (${HOURS_NOTE})`

const SAFETY_SUBJECT = {
  [PRIORITY.FATAL]: `FATAL CASE, report within ${FATAL_REPORT_HOURS} hours`,
  [PRIORITY.SERIOUS]: 'SERIOUS safety report',
  [PRIORITY.ROUTINE]: 'Safety report',
}

function safetyToStaff(inquiry) {
  const fatal = inquiry.priority === PRIORITY.FATAL
  return {
    to: inquiry.inbox.email,
    ...(inquiry.email ? { replyTo: { name: inquiry.name, address: inquiry.email } } : {}),
    urgent: inquiry.priority > PRIORITY.ROUTINE,
    // Subjects show on locked phones, so they carry no health details.
    subject: `${SAFETY_SUBJECT[inquiry.priority]}: ${inquiry.reference}`,
    text: lines(
      ...(fatal ? [`A DEATH WAS REPORTED. The Pharmacy and Poisons Board must have this case by ${nairobiTime(fatalDeadline(inquiry.createdAt))}.`, ''] : []),
      ...(inquiry.priority === PRIORITY.SERIOUS ? ['The sender says this case is SERIOUS. Check it today.', ''] : []),
      `This report was sent to ${inquiry.inbox.name} only. Please do not forward it outside pharmacovigilance.`,
      '',
      `Reference: ${inquiry.reference}`,
      `Received: ${nairobiTime(inquiry.createdAt)}`,
      '',
      'REPORTER',
      `Name: ${inquiry.name}`,
      inquiry.company ? `Workplace: ${inquiry.company}` : null,
      inquiry.phone ? `Phone: ${inquiry.phone}` : null,
      inquiry.email ? `Email: ${inquiry.email}` : null,
      ...reportSections(inquiry.report).flatMap(({ title, rows }) => ['', title.toUpperCase(), ...rows.map(([label, value]) => `${label}: ${value}`)]),
      '',
      `Open it in your private inbox: ${config.appUrl}/portal`,
    ),
  }
}

function safetyToReporter(inquiry) {
  return {
    to: inquiry.email,
    replyTo: { name: inquiry.inbox.name, address: inquiry.inbox.email },
    subject: `We received your report (${inquiry.reference})`,
    // No health details: other people may see this person's email.
    text: lines(
      greeting(inquiry.name),
      '',
      'Thank you. Your report has been saved and sent to our pharmacovigilance (medicine safety) team only.',
      'To add something, reply to this email and keep the reference below.',
      '',
      'If someone is unwell, please see a doctor or go to the nearest hospital. Do not wait for our reply.',
      '',
      `Reference: ${inquiry.reference}`,
    ),
  }
}

const BOOKING_NEWS = {
  BOOKED: { client: 'Your consultation is booked', staff: 'New consultation' },
  MOVED: { client: 'Your consultation has a new time', staff: 'Consultation moved' },
  CONFIRMED: { client: 'Your consultation is confirmed', staff: 'Consultation confirmed' },
  CANCELLED: { client: 'Your consultation is cancelled', staff: 'Consultation cancelled' },
}

function bookingDetails(appointment) {
  return [
    `Date: ${appointment.date}`,
    `Time: ${appointment.startTime} - ${appointment.endTime} (${HOURS_NOTE})`,
    `Ref:  ${appointment.code}`,
  ]
}

function bookingToStaff(appointment, event) {
  return {
    to: appointment.provider.inbox.email,
    replyTo: { name: appointment.patientName, address: appointment.patientEmail },
    subject: `${BOOKING_NEWS[event].staff} ${appointment.code}: ${appointment.date} at ${appointment.startTime}`,
    text: lines(
      `${BOOKING_NEWS[event].staff}. Reply to this email to reach the client directly.`,
      '',
      ...bookingDetails(appointment),
      `Type: ${appointment.type}`,
      '',
      `Client:  ${appointment.patientName}`,
      appointment.company ? `Company: ${appointment.company}` : null,
      `Email:   ${appointment.patientEmail}`,
      appointment.patientPhone ? `Phone:   ${appointment.patientPhone}` : null,
      ...(appointment.notes && event === 'BOOKED' ? ['', appointment.notes] : []),
    ),
  }
}

function bookingToClient(appointment, event) {
  const { provider } = appointment
  return {
    to: appointment.patientEmail,
    ...(provider.inbox?.email ? { replyTo: { name: provider.name, address: provider.inbox.email } } : {}),
    subject: `${BOOKING_NEWS[event].client} (${appointment.code})`,
    text: lines(
      greeting(appointment.patientName),
      '',
      `${BOOKING_NEWS[event].client} with ${provider.name}, ${provider.title}.`,
      '',
      ...bookingDetails(appointment),
      ...(event === 'CANCELLED'
        ? ['', `You can book another time at ${config.appUrl}/book`]
        : ['', 'To change or cancel it, reply to this email. If you booked while signed in, you can also use your portal.']),
    ),
  }
}

// ------------------------------------------------------------------ queueing

/** Emails for a new inquiry: its one recipient, and a confirmation to the sender. */
export function inquiryDeliveries(inboxId) {
  return [{ kind: 'INQUIRY_STAFF', inboxId }, { kind: 'INQUIRY_VISITOR' }]
}

/** Emails for a safety report. People without an email address can report too. */
export function safetyDeliveries(inboxId, email) {
  return [{ kind: 'INQUIRY_STAFF', inboxId }, ...(email ? [{ kind: 'INQUIRY_VISITOR' }] : [])]
}

/** Queue emails for a booking change. `notify` picks who still needs to hear. */
export async function queueBookingEmails(appointment, event, notify = ['client', 'staff']) {
  try {
    return await sendBookingEmails(appointment, event, notify)
  } catch (error) {
    // The booking itself is saved; an email problem must not report it as failed.
    console.error(`Booking emails for ${appointment.code} not queued: ${error.code || error.name}`)
    return { emailed: false }
  }
}

async function sendBookingEmails(appointment, event, notify) {
  const inbox = await db.inbox.findFirst({
    where: { providerId: appointment.providerId, isActive: true, email: { not: null } },
    select: { id: true },
  })
  const rows = []
  if (notify.includes('client')) rows.push({ kind: `BOOKING_CLIENT_${event}` })
  if (notify.includes('staff') && inbox) rows.push({ kind: `BOOKING_STAFF_${event}`, inboxId: inbox.id })
  const created = await Promise.all(rows.map((row) => db.emailDelivery.create({
    data: { ...row, appointmentId: appointment.id },
    select: { id: true, kind: true },
  })))
  const sent = await deliver(created.map((row) => row.id))
  return { emailed: created.some((row) => row.kind.startsWith('BOOKING_CLIENT') && sent.has(row.id)) }
}

// ------------------------------------------------------------------- sending

const INBOX_FIELDS = { id: true, name: true, description: true, email: true, isActive: true }

/** Build the email, or return null when it must no longer be sent. */
async function compose(delivery) {
  if (delivery.inquiryId) {
    const inquiry = await db.inquiry.findFirst({
      where: { id: delivery.inquiryId, deletedAt: null },
      include: { inbox: { select: INBOX_FIELDS } },
    })
    if (!inquiry?.inbox?.email) return null
    const isSafety = inquiry.topic === SAFETY_TOPIC.code
    if (delivery.kind === 'INQUIRY_VISITOR') return isSafety ? safetyToReporter(inquiry) : inquiryToVisitor(inquiry)
    // Passed on since it was queued: the new holder has their own email.
    if (delivery.inboxId !== inquiry.inboxId) return null
    return isSafety ? safetyToStaff(inquiry) : inquiryToStaff(inquiry)
  }
  const appointment = await db.appointment.findFirst({
    where: { id: delivery.appointmentId, deletedAt: null },
    include: { provider: { include: { inbox: { select: INBOX_FIELDS } } } },
  })
  if (!appointment) return null
  const [, audience, event] = delivery.kind.split('_')
  if (audience === 'CLIENT') return bookingToClient(appointment, event)
  if (!appointment.provider.inbox?.email || appointment.provider.inbox.id !== delivery.inboxId) return null
  return bookingToStaff(appointment, event)
}

/** A short code for the portal. Server replies can contain addresses, so they are never kept. */
function errorCode(error) {
  return `${error.code || 'SEND_ERROR'}${error.responseCode ? `_${error.responseCode}` : ''}`.slice(0, 60)
}

async function deliverOne(id) {
  const now = new Date()
  const claimed = await db.emailDelivery.updateMany({
    where: { id, status: 'PENDING', nextAttemptAt: { lte: now } },
    data: { nextAttemptAt: new Date(now.getTime() + LEASE), attempts: { increment: 1 } },
  })
  if (!claimed.count) return false
  const delivery = await db.emailDelivery.findUnique({ where: { id } })
  const finish = (data) => db.emailDelivery.update({ where: { id }, data })

  const stale = !delivery.inboxId && now - delivery.createdAt > VISITOR_EMAIL_MAX_AGE
  const message = stale ? null : await compose(delivery)
  if (!message) {
    await finish({ status: 'CANCELLED', lastError: stale ? 'TOO_OLD' : 'NO_LONGER_NEEDED' })
    return false
  }
  try {
    // A stable Message-ID lets mail servers drop a copy if we stop right after sending.
    await sendMail({ ...message, messageId: `<${delivery.id}@comethealthcares.com>` })
    await finish({ status: 'SENT', sentAt: new Date(), lastError: null })
    return true
  } catch (error) {
    const refused = error.code === 'EENVELOPE' && error.responseCode >= 500
    const delay = RETRY_DELAYS[delivery.attempts - 1]
    await finish(refused || !delay
      ? { status: 'FAILED', lastError: errorCode(error) }
      : { lastError: errorCode(error), nextAttemptAt: new Date(Date.now() + delay) })
    console.error(`Email ${delivery.id} not sent: ${errorCode(error)}`)
    return false
  }
}

/** Try to send these emails now. Returns the ids that were sent; never throws. */
export async function deliver(ids) {
  // Without an email account they simply wait, and go out once one is set up.
  if (!mailConfigured()) return new Set()
  const results = await Promise.all(ids.map((id) => deliverOne(id).catch((error) => {
    console.error(`Email ${id} not processed: ${error.code || error.name}`)
    return false
  })))
  return new Set(ids.filter((_, index) => results[index]))
}

/** Retry whatever is due, oldest first. */
export async function deliverDue(limit = 10) {
  if (!mailConfigured()) return { processed: 0, sent: 0 }
  const due = await db.emailDelivery.findMany({
    where: { status: 'PENDING', nextAttemptAt: { lte: new Date() } },
    orderBy: { nextAttemptAt: 'asc' },
    take: limit,
    select: { id: true },
  })
  const sent = await deliver(due.map((row) => row.id))
  return { processed: due.length, sent: sent.size }
}

export async function retryDelivery(id) {
  await db.emailDelivery.updateMany({
    where: { id, OR: [{ status: 'FAILED' }, { status: 'PENDING', nextAttemptAt: { gt: new Date(Date.now() + LEASE) } }] },
    data: { status: 'PENDING', attempts: 0, nextAttemptAt: new Date() },
  })
  await deliver([id])
  return db.emailDelivery.findUnique({ where: { id }, select: { id: true, status: true, attempts: true, lastError: true } })
}
