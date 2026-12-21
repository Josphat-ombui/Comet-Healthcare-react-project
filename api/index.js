// Vercel Function entry: serves every /api/* request with the Express API.

const configured = process.env.DATABASE_URL_APP && process.env.JWT_SECRET && process.env.OBJECT_ENCRYPTION_KEY

// Preview deployments have no database on purpose, so they can never touch
// real customer records. Answer clearly instead of crashing on import.
function unavailable(_req, res) {
  res.statusCode = 503
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify({ error: 'This service is not available here. Please call or email us instead.' }))
}

export default configured ? (await import('../packages/api/index.js')).default : unavailable
