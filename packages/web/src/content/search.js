// Settings for search engines, kept with the website content and changed under
// "Search engines" in the website editor. Shared by the pages and the server.

/** The code from a sign-up tag, whether someone pasted only the code or the whole tag. */
export function verificationCode(value) {
  const text = String(value || '').trim()
  const inTag = text.match(/content\s*=\s*["']([^"']+)["']/i)?.[1]
  const code = (inTag || text).trim()
  return /^[\w-]{6,120}$/.test(code) ? code : ''
}

/** A full https address such as https://www.comethealthcares.com, or '' when it does not look right. */
export function siteAddress(value) {
  const text = String(value || '').trim().replace(/\/+$/, '')
  return /^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(text) ? text.toLowerCase() : ''
}
