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

/** Earlier versions stored sample details and certificates Comet does not hold. Values changed by hand are kept. */
const OLD_VALUES = {
  name: /^Comet Healthcare Pharmaceutical Ltd$/,
  legalName: /^Comet Healthcare Pharmaceutical Limited$/,
  addressLine1: /^Plot 89, Export Processing Zone, Athi River$/,
  addressLine2: /^Machakos County, Kenya$/,
  poBox: /^P\.O\. Box 1000-00100, Nairobi$/,
  tagline: /GMP[\s-]certified/i,
  ppbNo: /^PPB RE-2021-0045$/,
  footerNote: /GMP[\s-]certified/i,
}

async function replaceOldValues() {
  const row = await prisma.setting.findUnique({ where: { key: 'company_profile' } })
  const stale = Object.keys(OLD_VALUES).filter((key) => OLD_VALUES[key].test(row?.value?.[key] ?? ''))
  if (!stale.length) return
  const value = { ...row.value, ...Object.fromEntries(stale.map((key) => [key, DEFAULT_COMPANY[key]])) }
  await prisma.setting.update({ where: { key: 'company_profile' }, data: { value } })
  console.log(`✓ Company profile: replaced ${stale.join(', ')}`)
}

/** Job titles as Comet writes them. A title changed by hand is kept. */
const RENAMED_TITLES = {
  'dr-peter-asingo': ['CEO & Founder', 'CEO and Founder'],
  'josphat-ombui': ['Facilities & Equipment Manager', 'F & E Manager'],
}

async function renameTitles() {
  for (const [slug, [from, to]] of Object.entries(RENAMED_TITLES)) {
    await prisma.provider.updateMany({ where: { slug, title: from }, data: { title: to } })
    await prisma.inbox.updateMany({ where: { companyId, code: slug, description: from }, data: { description: to } })
  }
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
  await replaceOldValues()
  await renameTitles()
  await seedAdmin()
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
