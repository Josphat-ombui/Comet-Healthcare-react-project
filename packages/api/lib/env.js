import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { config } from 'dotenv'

const dir = path.dirname(fileURLToPath(import.meta.url))
config({ path: path.resolve(dir, '../../../.env') })

// Booking dates and slots are Kenyan wall-clock times. Hosted servers run in
// UTC, which would offer slots that have already passed.
process.env.TZ = process.env.APP_TIMEZONE || 'Africa/Nairobi'
