// Production setup: real reference data and one administrator. Unlike seed.js it
// adds no demo accounts, sample customers, testimonials or documents.
// Safe to re-run; runs on every production deployment.

import crypto from 'node:crypto'
import { PrismaClient } from '@prisma/client'
import '../packages/api/lib/env.js'
import { sha256 } from '../packages/api/lib/auth.js'
import { DEFAULT_COMPANY } from '../packages/api/lib/documents.js'
import { seedEnquiryInboxes, seedExperts, seedReferenceData } from './reference-data.js'

const prisma = new PrismaClient()
const companyId = 'cmp_comet'
const SETUP_LINK_DAYS = 7

/** Create the first administrator, who chooses a password through a one-time link. */
async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const setupToken = process.env.ADMIN_SETUP_TOKEN
  if (!email || !setupToken) return
  if (await prisma.user.findFirst({ where: { companyId, role: 'ADMIN' } })) return

  const byCode = (code) => ({ where: { companyId_code: { companyId, code } } })
  const [branch, department, role] = await Promise.all([
    prisma.branch.findUnique(byCode('br_nairobi_hq')),
    prisma.department.findUnique(byCode('management')),
    prisma.accessRole.findUnique(byCode('ADMIN')),
  ])
  await prisma.user.create({
    data: {
      companyId,
      email,
      // Not a bcrypt hash, so no password can match until the link is used.
      passwordHash: `unset:${crypto.randomUUID()}`,
      firstName: 'Comet',
      lastName: 'Admin',
      role: 'ADMIN',
      branchId: branch?.id,
      departmentId: department?.id,
      resetTokenHash: sha256(setupToken),
      resetTokenExp: new Date(Date.now() + SETUP_LINK_DAYS * 24 * 60 * 60 * 1000),
      userRoles: { create: { companyId, roleId: role.id } },
    },
  })
  console.log('✓ Administrator created')
}

async function main() {
  await seedReferenceData(prisma, companyId)
  await seedExperts(prisma)
  await seedEnquiryInboxes(prisma, companyId)
  await prisma.setting.upsert({
    where: { key: 'company_profile' },
    update: {},
    create: { key: 'company_profile', value: DEFAULT_COMPANY },
  })
  await seedAdmin()
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
