// Vercel Function entry. Public pages, /robots.txt and /sitemap.xml are answered
// by lib/pages.js with each page's own title and words for search engines; every
// /api/* request goes to the Express API, which is only loaded when needed.

import { isPageRequest, renderPage } from '../packages/api/lib/pages.js'

const configured = Boolean(process.env.DATABASE_URL_APP && process.env.JWT_SECRET && process.env.OBJECT_ENCRYPTION_KEY)

// Preview deployments have no database on purpose, so they can never touch
// real customer records. Answer clearly instead of crashing on import.
function unavailable(_req, res) {
  res.statusCode = 503
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify({ error: 'This service is not available here. Please call or email us instead.' }))
}

let api
const loadApi = () => (api ||= configured ? import('../packages/api/index.js').then((module) => module.default) : Promise.resolve(unavailable))

export default async function handler(req, res) {
  if (isPageRequest(req)) return renderPage(req, res, { configured })
  return (await loadApi())(req, res)
}
