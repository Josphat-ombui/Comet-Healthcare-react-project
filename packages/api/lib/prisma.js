import './env.js'
import { PrismaClient } from '@prisma/client'

// Migrations/seeds use DATABASE_URL (owner). The runtime uses DATABASE_URL_APP
// (non-owner) when set so PostgreSQL RLS is actually enforced.
const url = process.env.DATABASE_URL_APP || process.env.DATABASE_URL

// Serverless Postgres can take a moment to wake, so allow longer than Prisma's
// 2s default for a connection before a tenant-scoped transaction gives up.
export const prisma = new PrismaClient({
  ...(url ? { datasources: { db: { url } } } : {}),
  transactionOptions: { maxWait: 10_000, timeout: 15_000 },
})
