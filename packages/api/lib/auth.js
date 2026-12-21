// Authentication helpers — bcrypt hashing, JWT signing/verification, password
// reset tokens, and the Express auth middlewares. No user data is ever logged.

import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { config } from './config.js'

export const SALT_ROUNDS = 12

export async function hashPassword(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS)
}

export async function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash)
}

/** Sign a JWT for the given user (attaching role so clients do not need a DB hit). */
export function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn },
  )
}

/** Return a raw (opaque) reset token plus its hashed form for storage. */
export function createResetToken() {
  const raw = crypto.randomBytes(32).toString('hex')
  return { raw, hash: sha256(raw), expiresAt: new Date(Date.now() + config.resetTokenTtlSeconds * 1000) }
}

export function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex')
}

// ---------------------------------------------------------------- middlewares

/** Require a signed-in account. resolvePrincipal has already checked the token
 *  against the account and session; a valid signature alone is not enough,
 *  because the session may be signed out or the account disabled. */
export function requireAuth(req, res, next) {
  if (req.auth?.userId) return next()
  const sent = (req.headers.authorization || '').startsWith('Bearer ')
  return res.status(401).json({ error: sent ? 'Session expired or invalid' : 'Authentication required' })
}

/** Restrict a route to specific roles, e.g. requireAuth, requireRole('ADMIN'). */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.auth || !roles.includes(req.auth.role)) {
      return res.status(403).json({ error: 'You do not have permission to do that' })
    }
    return next()
  }
}

/** Shrink a JWT payload to the shape browsers expect from /api/auth/me. */
export function toPublicUser(user) {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone ?? null,
    company: user.company ?? null,
    role: user.role,
    providerId: user.providerId ?? null,
    createdAt: user.createdAt,
  }
}