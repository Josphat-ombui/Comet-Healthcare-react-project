// Centralised environment config. Every variable used by the server is read
// here so there is a single place to see what is required/optional.
// See `.env.example` for documentation of each value.

import './env.js'
import { SESSION_POLICY } from '../../shared/src/identity.js'

const int = (value, fallback) => {
  const parsed = Number.parseInt(value, 10)
  return Number.isNaN(parsed) ? fallback : parsed
}

// The development fallbacks are public in this repository, so production must
// never sign sessions or encrypt data with them.
if (process.env.NODE_ENV === 'production') {
  const unset = (value) => !value || value.startsWith('replace-')
  const missing = ['JWT_SECRET', 'OBJECT_ENCRYPTION_KEY'].filter((name) => unset(process.env[name]))
  if (missing.length) throw new Error(`Missing production secrets: ${missing.join(', ')}`)
}

export const config = {
  port: int(process.env.PORT, 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',

  databaseUrl: process.env.DATABASE_URL_APP || process.env.DATABASE_URL || '',

  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-do-not-use-in-production',
  // Long-lived tokens remain accepted for the existing storefront flow.
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  // Defaults to the legacy token lifetime so the storefront keeps working;
  // set JWT_ACCESS_TTL=15m to use short-lived tokens with the refresh cookie.
  jwtAccessTtl: process.env.JWT_ACCESS_TTL || process.env.JWT_EXPIRES_IN || '7d',
  // Reset tokens are only valid this long (seconds).
  resetTokenTtlSeconds: int(process.env.RESET_TOKEN_TTL_SECONDS, 60 * 60 * 4),
  objectEncryptionKey: process.env.OBJECT_ENCRYPTION_KEY || '',

  // Phase 5 shared services. R2 is used when all four connection values are
  // present; otherwise uploads fall back to encrypted local object storage.
  objects: {
    r2AccountId: process.env.R2_ACCOUNT_ID || '',
    r2AccessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    r2SecretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
    r2Bucket: process.env.R2_BUCKET || '',
    publicBaseUrl: process.env.R2_PUBLIC_BASE_URL || '',
    maxUploadBytes: int(process.env.MAX_UPLOAD_BYTES, 25 * 1024 * 1024),
    signedUrlTtlSeconds: int(process.env.SIGNED_URL_TTL_SECONDS, 15 * 60),
    localDir: process.env.LOCAL_OBJECT_DIR || 'storage/objects',
    scanHookUrl: process.env.FILE_SCAN_HOOK_URL || '',
  },
  queues: {
    enabled: process.env.QUEUES_ENABLED !== 'false',
    prefix: process.env.BULLMQ_PREFIX || 'comet',
    retentionSweepCron: process.env.RETENTION_SWEEP_CRON || '0 2 * * *',
  },
  // Phase 6 finance. eTIMS queue metadata only; provider credentials, if any,
  // belong in a secret store and are never exposed through this config block.
  finance: {
    etimsPayloadVersion: process.env.ETIMS_PAYLOAD_VERSION || '1.0',
    etimsProvider: process.env.ETIMS_PROVIDER || 'internal-queue',
  },
  // Phase 9 procurement. This is a BUSINESS matching tolerance in basis points
  // (100 bps = 1%), used only to decide MATCHED vs DISCREPANCY. It is NOT a
  // statutory, tax or exchange-rate value and must never be used to compute tax.
  procurement: {
    matchToleranceBps: Math.max(0, int(process.env.PROCUREMENT_MATCH_TOLERANCE_BPS, 0)),
  },
  // Phase 15 webhooks. Signing secrets are always per-subscription and stored
  // encrypted; there is no process-wide plaintext signing secret. The callback
  // verifier uses the linked API key's SHA-256 hash as its HMAC key.
  webhook: {
    maxAttempts: Math.max(1, int(process.env.WEBHOOK_MAX_ATTEMPTS, 5)),
    callbackTtlSeconds: Math.max(30, int(process.env.WEBHOOK_CALLBACK_TTL_SECONDS, 300)),
    deliveryTimeoutMs: Math.max(1000, int(process.env.WEBHOOK_DELIVERY_TIMEOUT_MS, 10_000)),
    retryBackoffMs: Math.max(100, int(process.env.WEBHOOK_RETRY_BACKOFF_MS, 2000)),
  },

  password: {
    enforceBreach: process.env.PASSWORD_BREACH_ENFORCE === 'true',
  },
  // Internal messaging never calls SMTP. DLP fails closed unless explicitly
  // switched to flag-only mode for a supervised rollout.
  dlp: {
    mode: process.env.DLP_MODE === 'flag' ? 'flag' : 'block',
  },
  realtime: {
    port: int(process.env.REALTIME_PORT, 4001),
    tokenTtl: process.env.REALTIME_TOKEN_TTL || '5m',
    corsOrigins: (process.env.REALTIME_CORS_ORIGINS || 'http://localhost:4000,http://localhost:5173,http://localhost:5174')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  },
  events: {
    redisUrl: process.env.REDIS_URL || '',
    stream: process.env.REDIS_EVENT_STREAM || 'comet.events',
    outboxPollMs: int(process.env.OUTBOX_POLL_MS, 1000),
  },
  session: {
    refreshTtlSeconds: int(process.env.REFRESH_TOKEN_TTL_SECONDS, SESSION_POLICY.refreshTokenTtlSeconds),
    maxConcurrent: int(process.env.MAX_CONCURRENT_SESSIONS, SESSION_POLICY.maxConcurrentSessions),
  },
  login: {
    maxAttempts: int(process.env.LOGIN_MAX_ATTEMPTS, 10),
    windowSeconds: int(process.env.LOGIN_WINDOW_SECONDS, 15 * 60),
  },
  oidc: {
    issuer: process.env.OIDC_ISSUER || '',
    clientId: process.env.OIDC_CLIENT_ID || '',
    clientSecret: process.env.OIDC_CLIENT_SECRET || '',
    redirectUri: process.env.OIDC_REDIRECT_URI || `${process.env.APP_URL || 'http://localhost:5173'}/auth/oidc/callback`,
    companyCode: process.env.OIDC_COMPANY_CODE || 'COMET',
    enabled: Boolean(process.env.OIDC_ISSUER && process.env.OIDC_CLIENT_ID && process.env.OIDC_CLIENT_SECRET),
  },

  smtp: {
    host: process.env.SMTP_HOST || '',
    port: int(process.env.SMTP_PORT, 587),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'Comet Healthcare <no-reply@comethealthcare.local>',
  },

  // Optional language model for the website assistant: any service with the
  // OpenAI chat format. Without a key the assistant answers by itself.
  chat: {
    key: process.env.CHAT_AI_KEY || '',
    url: process.env.CHAT_AI_URL || 'https://api.groq.com/openai/v1/chat/completions',
    model: process.env.CHAT_AI_MODEL || 'openai/gpt-oss-120b',
  },

  // Staff mailboxes. Providers name both servers alike (smtp.example.com and
  // imap.example.com), so IMAP_HOST is only needed when they differ.
  mailbox: {
    host: process.env.IMAP_HOST || (process.env.SMTP_HOST || '').replace(/^smtp\./, 'imap.'),
    port: int(process.env.IMAP_PORT, 993),
  },

  // Shared secret for the scheduled email retry (Vercel sends it as a bearer token).
  cronSecret: process.env.CRON_SECRET || '',

  appUrl: process.env.APP_URL || 'http://localhost:5173',
}