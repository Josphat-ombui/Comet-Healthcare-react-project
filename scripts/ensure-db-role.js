// Prepares the restricted database role the live API signs in with.

import { PrismaClient } from '@prisma/client'

/**
 * Create the restricted runtime role with the password from DATABASE_URL_APP
 * before migrating, so the development password in the first migration is never
 * used. Changing the URL's password and redeploying rotates it.
 */
async function ensureRuntimeRole() {
  const app = new URL(process.env.DATABASE_URL_APP)
  const password = decodeURIComponent(app.password)
  if (app.username !== 'comet_app') throw new Error('DATABASE_URL_APP must use the comet_app role')
  if (password.length < 24) throw new Error('DATABASE_URL_APP needs a password of at least 24 characters')

  const prisma = new PrismaClient()
  try {
    const existing = await prisma.$queryRaw`SELECT 1 FROM pg_roles WHERE rolname = 'comet_app'`
    const [{ statement }] = await prisma.$queryRaw`
      SELECT format(${`${existing.length ? 'ALTER' : 'CREATE'} ROLE comet_app LOGIN PASSWORD %L`}, ${password}::text) AS statement`
    await prisma.$executeRawUnsafe(statement)
  } catch {
    // The original error can contain the statement, and so the password.
    throw new Error('Could not set up the comet_app database role')
  } finally {
    await prisma.$disconnect()
  }
}

await ensureRuntimeRole()
console.log('✓ Runtime database role ready')
