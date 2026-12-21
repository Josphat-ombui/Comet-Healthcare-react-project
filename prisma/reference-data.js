// Real Comet reference data shared by the development seed and the production
// setup: company, branches, departments, roles and the expert directory.

import { SEED_EXPERTS as EXPERTS } from '../packages/web/src/lib/experts.js'
import { PERMISSIONS, ROLE_PERMISSIONS } from '../packages/shared/src/permissions.js'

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
  for (const [code, description] of Object.entries(PERMISSIONS)) {
    await prisma.permission.upsert({
      where: { companyId_code: { companyId, code } },
      update: { description },
      create: { companyId, code, description },
    })
  }
  for (const [code, permissions] of Object.entries(ROLE_PERMISSIONS)) {
    const role = await prisma.accessRole.upsert({
      where: { companyId_code: { companyId, code } },
      update: { name: code, isSystem: true },
      create: { companyId, code, name: code, isSystem: true },
    })
    for (const permissionCode of permissions) {
      const permission = await prisma.permission.findUnique({
        where: { companyId_code: { companyId, code: permissionCode } },
      })
      if (!permission) continue
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
        update: {},
        create: { companyId, roleId: role.id, permissionId: permission.id },
      })
    }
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
          email: exp.email,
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
