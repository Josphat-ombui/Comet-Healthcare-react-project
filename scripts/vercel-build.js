// Vercel build: photo listing, Prisma client, database setup, then the website.
// Only production deployments touch the database.

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { scanGallery } from '../packages/api/lib/media.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function run(command, args) {
  const { status } = spawnSync(command, args, { cwd: root, stdio: 'inherit' })
  if (status !== 0) process.exit(status ?? 1)
}

fs.writeFileSync(path.join(root, 'packages/api/gallery-manifest.json'), JSON.stringify(scanGallery()))
run('node', ['scripts/prisma.js', 'generate', '--schema', 'prisma/schema.prisma'])

if (process.env.VERCEL_ENV === 'production' && process.env.DATABASE_URL) {
  run('node', ['scripts/ensure-db-role.js'])
  run('node', ['scripts/prisma.js', 'migrate', 'deploy', '--schema', 'prisma/schema.prisma'])
  run('node', ['prisma/seed-production.js'])
}

run('npm', ['run', 'build'])

// Pages are sent by the server (packages/api/lib/pages.js), each with its own
// title and words for search engines, so the built page moves next to it.
// Without a static index.html, "/" also reaches the server.
const built = path.join(root, 'packages/web/dist/index.html')
fs.copyFileSync(built, path.join(root, 'packages/api/page-shell.html'))
fs.rmSync(built)
