// Status changes shared by the expert's own list and the admin portal.

import { queueBookingEmails } from './email-queue.js'
import { db } from './tenant.js'
import { HttpError, isUniqueViolation } from './util.js'

const ANNOUNCED = new Set(['CONFIRMED', 'CANCELLED'])

export async function changeBookingStatus(appointment, status, notify) {
  if (appointment.status === status) {
    return db.appointment.findUnique({ where: { id: appointment.id }, include: { provider: true } })
  }
  const updated = await db.appointment.update({
    where: { id: appointment.id },
    data: { status },
    include: { provider: true },
  }).catch((error) => {
    if (isUniqueViolation(error)) throw new HttpError(409, 'Another booking already holds that time')
    throw error
  })
  if (ANNOUNCED.has(status)) await queueBookingEmails(updated, status, notify)
  return updated
}
