// Real Comet reference data shared by the development seed and the production
// setup: company, branches, departments, roles and the expert directory.

import { SEED_EXPERTS as EXPERTS } from '../packages/web/src/lib/experts.js'
import { PERMISSIONS, ROLE_PERMISSIONS } from '../packages/shared/src/permissions.js'
import { resolveTopic } from '../packages/shared/src/enquiries.js'
import { SAFETY_INBOX, SAFETY_TOPIC } from '../packages/shared/src/safety.js'

const DEPARTMENTS = [
  { code: 'sales', name: 'Sales', address: 'sales@internal' },
  { code: 'repairs', name: 'Repairs & Service', address: 'repairs@internal' },
  { code: 'procurement', name: 'Procurement', address: 'procurement@internal' },
  { code: 'stores', name: 'Stores', address: 'stores@internal' },
  { code: 'production', name: 'Production', address: 'production@internal' },
  { code: 'quality', name: 'Quality Assurance', address: 'quality@internal' },
  { code: 'finance', name: 'Finance', address: 'finance@internal' },
  { code: 'hr', name: 'Human Resources', address: 'hr@internal' },
  { code: 'customer-care', name: 'Customer Care', address: 'customercare@internal' },
  { code: 'management', name: 'Management', address: 'management@internal' },
]

export async function seedReferenceData(prisma, companyId) {
  await prisma.company.upsert({
    where: { id: companyId },
    update: {},
    create: {
      id: companyId,
      code: 'COMET',
      name: 'Comet Healthcare Pharmaceutical Ltd',
    },
  })

  await prisma.branch.upsert({
    where: { companyId_code: { companyId, code: 'br_nairobi_hq' } },
    update: {},
    create: {
      companyId,
      code: 'br_nairobi_hq',
      name: 'Nairobi HQ',
      type: 'HQ',
      city: 'Nairobi',
    },
  })
  await prisma.branch.upsert({
    where: { companyId_code: { companyId, code: 'br_machakos_plant' } },
    update: {},
    create: {
      companyId,
      code: 'br_machakos_plant',
      name: 'Machakos Plant',
      type: 'PLANT',
      city: 'Machakos',
    },
  })

  for (const dept of DEPARTMENTS) {
    const department = await prisma.department.upsert({
      where: { companyId_code: { companyId, code: dept.code } },
      update: {},
      create: { companyId, code: dept.code, name: dept.name, internalAddress: dept.address },
    })
    await prisma.inbox.upsert({
      where: { companyId_internalAddress: { companyId, internalAddress: dept.address } },
      update: {},
      create: {
        companyId,
        departmentId: department.id,
        kind: 'DEPARTMENT',
        code: `inbox_${dept.code}`,
        name: `${dept.name} Shared Inbox`,
        internalAddress: dept.address,
      },
    })
  }

  // ---- Phase 3 RBAC catalogue ----
  // Batched: this runs on every deployment, across regions from the database.
  await prisma.permission.createMany({
    data: Object.entries(PERMISSIONS).map(([code, description]) => ({ companyId, code, description })),
    skipDuplicates: true,
  })
  const permissions = await prisma.permission.findMany({ where: { companyId } })
  for (const { id, code, description } of permissions) {
    if (PERMISSIONS[code] && PERMISSIONS[code] !== description) {
      await prisma.permission.update({ where: { id }, data: { description: PERMISSIONS[code] } })
    }
  }
  const permissionIds = new Map(permissions.map(({ id, code }) => [code, id]))
  for (const [code, granted] of Object.entries(ROLE_PERMISSIONS)) {
    const role = await prisma.accessRole.upsert({
      where: { companyId_code: { companyId, code } },
      update: { name: code, isSystem: true },
      create: { companyId, code, name: code, isSystem: true },
    })
    await prisma.rolePermission.createMany({
      data: granted
        .filter((permission) => permissionIds.has(permission))
        .map((permission) => ({ companyId, roleId: role.id, permissionId: permissionIds.get(permission) })),
      skipDuplicates: true,
    })
  }
  console.log(`✓ RBAC catalogue: ${Object.keys(PERMISSIONS).length} permissions, ${Object.keys(ROLE_PERMISSIONS).length} roles`)
}

export async function seedExperts(prisma) {
  // ---- Experts (seeded once) ----
  if ((await prisma.provider.count()) === 0) {
    for (const exp of EXPERTS) {
      const provider = await prisma.provider.create({
        data: {
          slug: exp.slug,
          name: exp.name,
          title: exp.title,
          specialty: exp.specialty,
          location: exp.location,
          bio: exp.bio,
          image: exp.image,
          yearsExperience: exp.yearsExperience,
          rating: exp.rating,
          reviewsCount: exp.reviewsCount,
          email: INBOX_ADDRESSES[exp.slug],
          phone: exp.phone,
        },
      })
      for (const day of exp.days) {
        await prisma.providerSchedule.create({
          data: {
            providerId: provider.id,
            dayOfWeek: day,
            startTime: exp.start,
            endTime: exp.end,
            slotMinutes: 30,
          },
        })
      }
    }
    console.log(`✓ Seeded ${EXPERTS.length} experts with schedules`)
  } else {
    console.log('∏ Experts already present, skipping')
  }
}

// First owner of each website topic. Administrators change these in the portal;
// 'general' needs no entry because it always goes to the default inbox.
const TOPIC_OWNERS = {
  cdmo: 'christopher-musembi',
  catalogue: 'peter-ngossi',
  quality: 'dr-george-wafula',
  laboratory: 'bramwel-wambua',
  production: 'julius-mala',
  delivery: 'ben-nyarondia',
  facilities: 'josphat-ombui',
}
const DEFAULT_OWNER = 'dr-peter-asingo'

// Where each person's private messages go at first setup. Never part of the
// website's content, which every visitor's browser downloads.
const INBOX_ADDRESSES = {
  'dr-peter-asingo': 'info@comethealthcares.com',
  'christopher-musembi': 'projects@comethealthcares.com',
  'dr-george-wafula': 'qualityassurance@comethealthcares.com',
  'bramwel-wambua': 'qc@comethealthcares.com',
  'peter-ngossi': 'sales@comethealthcares.com',
  'julius-mala': 'production@comethealthcares.com',
  'josphat-ombui': 'engineering@comethealthcares.com',
  'ben-nyarondia': 'dispatch@comethealthcares.com',
}

/**
 * The inbox for side effects and product problems. It starts without an address:
 * the website form stays closed until an administrator enters the code sent to
 * the mailbox, which proves that somebody reads it.
 */
async function seedSafetyInbox(prisma, companyId) {
  const matchValue = SAFETY_TOPIC.code
  if (await prisma.routingRule.findFirst({ where: { companyId, matchType: 'FORM_TYPE', matchValue } })) return
  await prisma.inbox.create({
    data: {
      companyId,
      kind: 'PERSONAL',
      code: SAFETY_INBOX,
      name: 'Pharmacovigilance',
      description: 'Medicine safety',
      internalAddress: `${SAFETY_INBOX}@internal`,
      classification: 'CONFIDENTIAL',
      receivesEnquiries: true,
      routingRules: { create: { companyId, name: 'Website topic: safety', matchType: 'FORM_TYPE', matchValue } },
    },
  })
  console.log('✓ Pharmacovigilance inbox')
}

/** One private inbox per expert. Runs once: later changes belong to administrators. */
export async function seedEnquiryInboxes(prisma, companyId) {
  if ((await prisma.inbox.count({ where: { companyId, receivesEnquiries: true } })) === 0) {
    const inboxIds = new Map()
    for (const expert of EXPERTS) {
      const provider = await prisma.provider.findUnique({ where: { slug: expert.slug } })
      const inbox = await prisma.inbox.create({
        data: {
          companyId,
          kind: 'PERSONAL',
          code: expert.slug,
          name: expert.name,
          description: expert.title,
          internalAddress: `${expert.slug}@internal`,
          classification: 'CONFIDENTIAL',
          receivesEnquiries: true,
          isDefault: expert.slug === DEFAULT_OWNER,
          providerId: provider?.id,
          // Confirmed by Comet on 2026-12-22.
          email: INBOX_ADDRESSES[expert.slug],
          emailConfirmedAt: new Date(),
        },
      })
      inboxIds.set(expert.slug, inbox.id)
    }
    await prisma.routingRule.createMany({
      data: Object.entries(TOPIC_OWNERS).map(([topic, slug]) => ({
        companyId,
        name: `Website topic: ${topic}`,
        matchType: 'FORM_TYPE',
        matchValue: topic,
        targetInboxId: inboxIds.get(slug),
      })),
    })
    console.log(`✓ Private inboxes: ${inboxIds.size}`)
  }

  await seedSafetyInbox(prisma, companyId)

  // Inquiries saved before private routing existed go to their topic's owner.
  const unrouted = await prisma.inquiry.findMany({ where: { companyId, inboxId: null, topic: { not: SAFETY_TOPIC.code } }, select: { id: true, kind: true } })
  if (!unrouted.length) return
  const [rules, fallback] = await Promise.all([
    prisma.routingRule.findMany({ where: { companyId, matchType: 'FORM_TYPE' } }),
    prisma.inbox.findFirst({ where: { companyId, isDefault: true } }),
  ])
  for (const { id, kind } of unrouted) {
    const topic = resolveTopic(null, kind).code
    const rule = rules.find((item) => item.matchValue === topic)
    await prisma.inquiry.update({ where: { id }, data: { topic, inboxId: rule?.targetInboxId || fallback?.id } })
  }
}
