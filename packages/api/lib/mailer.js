// Mailer — Nodemailer wrapper.
//
// CONFIG: if `SMTP_HOST` is set the server sends real mail through that SMTP
// server. If it is empty the server runs in "dev mail" mode: emails are NOT
// delivered and are printed to the console instead (useful during development).
//
// SWAPPING TO A TRANSACTIONAL API (RESEND / SENDGRID):
// Replace the body of `sendMail` below with a call to your provider. For Resend:
//   const { Resend } = require('resend')
//   const resend = new Resend(process.env.RESEND_API_KEY)   // add to .env
//   await resend.emails.send({ from: config.smtp.from, to, subject, html })
// Resend/null other providers are NOT required for the app to work.

import nodemailer from 'nodemailer'
import { config } from './config.js'

let transporter = null

function getTransporter() {
  if (!config.smtp.host) return null
  if (transporter) return transporter
  transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port === 465,
    // Never fall back to an unencrypted connection for customer messages.
    requireTLS: config.isProd && config.smtp.port !== 465,
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 12_000,
    auth:
      config.smtp.user && config.smtp.pass
        ? { user: config.smtp.user, pass: config.smtp.pass }
        : undefined,
  })
  return transporter
}

export const mailConfigured = () => Boolean(config.smtp.host)

/** Send an email to one address. In dev mode the content is logged instead of delivered. */
export async function sendMail({ to, subject, text, replyTo, messageId, urgent }) {
  const active = getTransporter()
  if (!active && config.isProd) {
    // Never write message bodies (names, phone numbers, reset links) to hosted logs.
    console.warn('Email not sent: SMTP is not configured')
    return { dev: true, to }
  }
  if (!active) {
    // DEV MAIL MODE — do not ship raw mail to a log in production without
    // reviewing what PII appears here. See README -> "Production readiness".
    console.log('\n======================== DEV MAIL ========================')
    console.log(`To:      ${to}`)
    console.log(`Subject: ${subject}`)
    console.log('-----------------------------------------------------------')
    console.log(text || '')
    console.log('===========================================================\n')
    return { dev: true, to }
  }
  const result = await active.sendMail({
    from: config.smtp.from,
    // An address object is never split into several recipients.
    to: { name: '', address: to },
    ...(replyTo ? { replyTo } : {}),
    ...(messageId ? { messageId } : {}),
    ...(urgent ? { priority: 'high' } : {}),
    subject,
    text,
  })
  return result
}

/** Send without failing the request. Resolves to true only if really delivered. */
export async function trySendMail(message) {
  try {
    const result = await sendMail(message)
    return !result.dev
  } catch (err) {
    // The server's own message can contain the recipient's address.
    console.error('Failed to send email:', err.code || err.name)
    return false
  }
}
