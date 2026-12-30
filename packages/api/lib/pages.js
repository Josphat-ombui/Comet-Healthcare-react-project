// The public pages as search engines and social networks first see them.
//
// The website is a React app, so without this every address answered with the
// same empty page and the home page's title. Here each page is sent with its
// own title, description, address, share picture, structured data and a plain
// text version of its words, all taken from the published website content.
// Also: /robots.txt, /sitemap.xml and a real "not found" for unknown addresses.
//
// Nothing here needs the rest of the API, so pages stay quick to start. When
// the database is slow or missing (preview deployments), the original content
// in packages/web/src/content is used.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DEFAULT_SITE_CONTENT } from '../../web/src/content/index.js'
import { resolveContent } from '../../web/src/content/model.js'
import { siteAddress, verificationCode } from '../../web/src/content/search.js'
import { canonicalPath, PUBLIC_PAGES, ROUTES } from '../../web/src/lib/navigation.js'
import { gallerySlide } from '../../web/src/lib/media.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export const DEFAULT_ORIGIN = 'https://comethealthcares.com'
const SHARE_PICTURE = '/images/comet-share.png'
const PRIVATE = /^\/(?:portal|login|register|forgot-password|reset-password)(?:\/|$)/
const CONTENT_TTL = 60_000
const CONTENT_WAIT = 2500

// ------------------------------------------------------------------ helpers

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Shorten to whole words, for descriptions that Google shows in about 155 characters. */
export function shorten(text, max = 158) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, clean.lastIndexOf(' ', max - 1))
  return `${cut.replace(/[,;:.\s-]+$/, '')}…`
}

const isLive = () => (process.env.VERCEL ? process.env.VERCEL_ENV === 'production' : process.env.NODE_ENV === 'production')

/** The Vercel copy of the site (name.vercel.app). Hostinger is the main site, so this copy stays out of search results. */
export const isVercelAddress = (req) => /\.vercel\.app$/i.test(String(req.headers?.host || '').split(':')[0])

/** Where the website lives: the address set in the editor, the host's setting, or the Vercel address. */
export const originOf = (content) => siteAddress(content.search?.address) || siteAddress(process.env.SITE_URL) || DEFAULT_ORIGIN

const absolute = (origin, url) => (/^https?:\/\//.test(url) ? url : `${origin}${url.startsWith('/') ? '' : '/'}${url}`)

// ------------------------------------------------------------------ content

let cached = null

/** The published content, kept for a minute. Falls back to the original content. */
export async function loadContent({ configured }) {
  if (!configured) return { content: DEFAULT_SITE_CONTENT, fresh: true }
  if (cached && Date.now() - cached.at < CONTENT_TTL) return { content: cached.content, fresh: true }
  try {
    const read = (async () => {
      const [{ getSiteContent }, { runWithTenant }] = await Promise.all([import('./content.js'), import('./tenant.js')])
      return runWithTenant({}, () => getSiteContent())
    })()
    const content = await Promise.race([
      read,
      new Promise((_resolve, reject) => setTimeout(() => reject(new Error('Website content took too long')), CONTENT_WAIT).unref?.()),
    ])
    cached = { at: Date.now(), content }
    return { content, fresh: true }
  } catch (error) {
    console.error('Pages: using the original website content:', error.message)
    return { content: cached?.content || DEFAULT_SITE_CONTENT, fresh: false }
  }
}

// ------------------------------------------------------------------ the shell

let shell = null

/** The built index.html, with the per-page block marked by seo:start and seo:end. */
function readShell() {
  if (shell) return shell
  for (const file of [path.resolve(__dirname, '../page-shell.html'), path.resolve(__dirname, '../../web/dist/index.html')]) {
    if (fs.existsSync(file)) {
      shell = fs.readFileSync(file, 'utf8')
      return shell
    }
  }
  shell = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><!--seo:start--><!--seo:end--></head><body><div id="root"></div></body></html>'
  return shell
}

// ------------------------------------------------------------------ what each address is

const visiblePeople = (content) => content.experts.profiles.items.filter((person) => person.slug && person.visible !== false)

/** Which page an address is, or null when the website has no such page. */
export function findPage(pathname, content) {
  const at = canonicalPath(pathname)
  const known = PUBLIC_PAGES.find((page) => page.path === at)
  if (known) return { ...known, kind: 'page' }
  const slug = at.match(new RegExp(`^${ROUTES.experts}/([\\w-]+)$`))?.[1]
  if (slug) {
    const person = visiblePeople(content).find((item) => item.slug === slug)
    return person ? { path: at, kind: 'person', person, parent: ROUTES.experts } : null
  }
  const booking = at.match(new RegExp(`^${ROUTES.book}/([\\w-]+)$`))?.[1]
  if (booking) {
    const person = visiblePeople(content).find((item) => item.slug === booking)
    return person ? { path: at, kind: 'booking', person, key: 'book', parent: ROUTES.book } : null
  }
  if (PRIVATE.test(at)) return { path: at, kind: 'private' }
  return null
}

/** The menu's own name for a page, for breadcrumbs. */
function shortName(content, pagePath) {
  const links = [...content.menu.links, ...content.menu.aboutLinks, ...content.footer.companyLinks, ...content.footer.exploreLinks, content.menu.button]
  const link = links.find((item) => item?.to === pagePath && item.label)
  if (link) return link.label
  const page = PUBLIC_PAGES.find((item) => item.path === pagePath)
  return page ? content[page.key].hero.title : content.global.brand
}

// ------------------------------------------------------------------ words for each page

function describe(page, content, origin) {
  const { brand } = content.global
  const shareImage = content.search.image ? absolute(origin, content.search.image) : absolute(origin, SHARE_PICTURE)
  if (page.kind === 'person' || page.kind === 'booking') {
    const { person } = page
    const who = [person.name, person.title].filter(Boolean).join(', ')
    return {
      title: page.kind === 'booking' ? `Book ${person.name} | ${brand}` : `${who} | ${brand}`,
      shareTitle: page.kind === 'booking' ? `Book ${person.name}` : who,
      description: shorten(person.bio || `${who} at ${brand}.`),
      image: person.image ? absolute(origin, person.image) : shareImage,
      imageAlt: `Portrait of ${person.name}`,
      type: page.kind === 'person' ? 'profile' : 'website',
    }
  }
  if (page.kind === 'private' || !page.key) {
    return { title: brand, shareTitle: brand, description: shorten(content.footer.about), image: shareImage, imageAlt: `${brand} logo`, type: 'website' }
  }
  const words = content[page.key]
  const hero = words.hero || {}
  const name = words.seo?.title || [hero.title, hero.highlight].filter(Boolean).join(' ') || brand
  return {
    title: page.key === 'home' ? name : `${name} | ${brand}`,
    shareTitle: name,
    description: shorten(words.seo?.description || hero.lead || hero.sub || content.footer.about),
    image: shareImage,
    imageAlt: content.search.image ? `${brand}` : `${brand} logo`,
    type: 'website',
  }
}

// ------------------------------------------------------------------ structured data

function postalAddress(text) {
  const parts = String(text || '').split(',').map((part) => part.trim()).filter(Boolean)
  const country = parts.at(-1)
  const known = { kenya: 'KE', uganda: 'UG', tanzania: 'TZ', rwanda: 'RW' }[country?.toLowerCase()]
  if (!known || parts.length < 3) return { '@type': 'PostalAddress', streetAddress: parts.join(', ') }
  return { '@type': 'PostalAddress', streetAddress: parts.slice(0, -2).join(', '), addressLocality: parts.at(-2), addressCountry: known }
}

function structuredData(page, content, origin, words) {
  const { global } = content
  const organizationId = `${origin}/#organization`
  // A LinkedIn address only names a page with /company/, /in/ or /school/ in it.
  const sameAs = Object.values(global.socials || {})
    .filter((url) => /^https:\/\/\S+$/.test(url) && (!/linkedin\.com/i.test(url) || /linkedin\.com\/(?:company|in|school)\//i.test(url)))
  const organization = {
    '@type': 'Organization',
    '@id': organizationId,
    name: global.legalName || global.brand,
    alternateName: global.brand,
    url: `${origin}/`,
    logo: global.logo ? absolute(origin, global.logo) : `${origin}/images/comet-logo.svg`,
    image: absolute(origin, content.search.image || SHARE_PICTURE),
    description: content.footer.about,
    foundingDate: '2006',
    email: global.email,
    telephone: global.phone.replace(/[^\d+]/g, ''),
    address: postalAddress(global.address),
    contactPoint: [{ '@type': 'ContactPoint', telephone: global.phone.replace(/[^\d+]/g, ''), email: global.email, contactType: 'customer service', availableLanguage: ['English', 'Swahili'] }],
    ...(sameAs.length ? { sameAs } : {}),
  }
  const graph = [
    organization,
    { '@type': 'WebSite', '@id': `${origin}/#website`, url: `${origin}/`, name: global.brand, publisher: { '@id': organizationId }, inLanguage: 'en-KE' },
  ]
  const url = `${origin}${page.path === '/' ? '/' : page.path}`
  const webPage = {
    '@type': page.kind === 'person' ? 'ProfilePage' : page.key === 'contact' ? 'ContactPage' : page.key === 'about' ? 'AboutPage' : 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: words.title,
    description: words.description,
    isPartOf: { '@id': `${origin}/#website` },
    about: { '@id': organizationId },
    inLanguage: 'en-KE',
  }
  if (page.path !== '/') {
    const trail = [{ name: shortName(content, '/'), path: '/' }]
    if (page.parent) trail.push({ name: shortName(content, page.parent), path: page.parent })
    trail.push({ name: page.person ? page.person.name : shortName(content, page.path), path: page.path })
    webPage.breadcrumb = {
      '@type': 'BreadcrumbList',
      itemListElement: trail.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: `${origin}${item.path === '/' ? '/' : item.path}` })),
    }
  }
  if (page.kind === 'person') {
    const personId = `${url}#person`
    webPage.mainEntity = { '@id': personId }
    graph.push({
      '@type': 'Person',
      '@id': personId,
      name: page.person.name,
      ...(page.person.title ? { jobTitle: page.person.title } : {}),
      ...(page.person.image ? { image: absolute(origin, page.person.image) } : {}),
      worksFor: { '@id': organizationId },
      url,
    })
  }
  graph.push(webPage)
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

// ------------------------------------------------------------------ words for readers without scripts

const TEXT_KEYS = ['lead', 'sub', 'body', 'text', 'desc', 'intro', 'description', 'caption']

/** The page's headings and text in plain HTML, for search engines and readers that do not run scripts. */
function plainText(page, content) {
  const out = []
  if (page.kind === 'person' || page.kind === 'booking') {
    const { person } = page
    out.push(`<h1>${escapeHtml(page.kind === 'booking' ? `Book ${person.name}` : person.name)}</h1>`)
    if (person.title) out.push(`<p>${escapeHtml(person.title)}</p>`)
    for (const text of [person.bio, person.bioMore]) if (text) out.push(`<p>${escapeHtml(text)}</p>`)
  } else if (page.key) {
    const words = content[page.key]
    const hidden = new Set(content.layout?.[page.key]?.hidden || [])
    const hero = words.hero || {}
    out.push(`<h1>${escapeHtml([hero.title, hero.highlight].filter(Boolean).join(' ') || content.global.brand)}</h1>`)
    for (const key of ['lead', 'sub']) if (hero[key]) out.push(`<p>${escapeHtml(hero[key])}</p>`)
    for (const [id, section] of Object.entries(words)) {
      if (id === 'seo' || id === 'hero' || hidden.has(id) || !section || typeof section !== 'object' || Array.isArray(section)) continue
      if (section.title) out.push(`<h2>${escapeHtml([section.title, section.highlight].filter(Boolean).join(' '))}</h2>`)
      else continue
      for (const key of TEXT_KEYS) if (typeof section[key] === 'string' && section[key]) out.push(`<p>${escapeHtml(section[key])}</p>`)
      if (Array.isArray(section.paragraphs)) for (const text of section.paragraphs) if (typeof text === 'string') out.push(`<p>${escapeHtml(text)}</p>`)
      const items = Array.isArray(section.items) ? section.items : []
      const named = items.filter((item) => item && typeof item === 'object' && (item.title || item.name)).slice(0, 12)
      if (named.length) {
        out.push('<ul>')
        for (const item of named) {
          const text = TEXT_KEYS.map((key) => item[key]).find((value) => typeof value === 'string' && value)
          out.push(`<li><strong>${escapeHtml(item.title || item.name)}</strong>${text ? ` ${escapeHtml(text)}` : ''}</li>`)
        }
        out.push('</ul>')
      }
    }
    if (page.key === 'experts' || page.key === 'team') {
      out.push('<ul>')
      for (const person of visiblePeople(content)) {
        out.push(`<li><a href="${ROUTES.experts}/${escapeHtml(person.slug)}">${escapeHtml(person.name)}</a>${person.title ? `, ${escapeHtml(person.title)}` : ''}</li>`)
      }
      out.push('</ul>')
    }
  }
  const { global } = content
  const links = [...content.menu.links, ...content.menu.aboutLinks, content.menu.report]
    .filter((link, i, all) => link?.to?.startsWith('/') && link.label && all.findIndex((other) => other?.to === link.to) === i)
  const nav = `<nav><ul>${links.map((link) => `<li><a href="${escapeHtml(link.to)}">${escapeHtml(link.label)}</a></li>`).join('')}</ul></nav>`
  const contact = `<p>${escapeHtml(global.legalName)} · ${escapeHtml(global.address)} · ${escapeHtml(global.phone)} · ${escapeHtml(global.email)}</p>`
  return `<noscript><header>${nav}</header><main>${out.join('')}</main><footer>${contact}</footer></noscript>`
}

// ------------------------------------------------------------------ the page

/** Ask the browser for the home page's first photo straight away, before the scripts run. */
function heroPreload(page, content) {
  if (page.key !== 'home') return ''
  const first = content.home.hero.slides.find((slide) => slide.image)
  if (!first) return ''
  const slide = gallerySlide(first)
  const set = slide.srcSet ? ` imagesrcset="${escapeHtml(slide.srcSet)}" imagesizes="${escapeHtml(slide.sizes)}"` : ''
  return `<link rel="preload" as="image" href="${escapeHtml(slide.src)}"${set} fetchpriority="high" />`
}

export function renderHtml(page, content, { live = isLive() } = {}) {
  const origin = originOf(content)
  const found = Boolean(page)
  const isPublic = found && page.kind !== 'private'
  const shown = page || { path: '/', kind: 'missing' }
  const words = found ? describe(page, content, origin) : {
    ...describe({ kind: 'private' }, content, origin),
    title: `Page not found | ${content.global.brand}`,
  }
  const url = `${origin}${shown.path === '/' ? '/' : shown.path}`
  const index = live && isPublic && page.kind !== 'booking'
  const google = verificationCode(content.search.google)
  const bing = verificationCode(content.search.bing)
  const tags = [
    `<title>${escapeHtml(words.title)}</title>`,
    `<meta name="description" content="${escapeHtml(words.description)}" />`,
    `<meta name="robots" content="${index ? 'index, follow, max-image-preview:large' : 'noindex, follow'}" />`,
    isPublic ? `<link rel="canonical" href="${escapeHtml(url)}" />` : '',
    google ? `<meta name="google-site-verification" content="${escapeHtml(google)}" />` : '',
    bing ? `<meta name="msvalidate.01" content="${escapeHtml(bing)}" />` : '',
    `<meta property="og:type" content="${words.type}" />`,
    `<meta property="og:site_name" content="${escapeHtml(content.global.brand)}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    `<meta property="og:title" content="${escapeHtml(words.shareTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(words.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(words.image)}" />`,
    words.image.endsWith(SHARE_PICTURE) ? '<meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />' : '',
    `<meta property="og:image:alt" content="${escapeHtml(words.imageAlt)}" />`,
    '<meta property="og:locale" content="en_KE" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(words.shareTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(words.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(words.image)}" />`,
    isPublic ? heroPreload(page, content) : '',
    isPublic ? `<script type="application/ld+json">${structuredData(page, content, origin, words)}</script>` : '',
  ].filter(Boolean).join('\n    ')

  const html = readShell()
  const start = html.indexOf('<!--seo:start')
  const end = html.indexOf('<!--seo:end-->')
  const head = start >= 0 && end > start
    ? `${html.slice(0, start)}${tags}${html.slice(end + '<!--seo:end-->'.length)}`
    : html.replace('</head>', `${tags}\n  </head>`)
  const body = isPublic ? plainText(page, content) : found ? '' : `<noscript><h1>Page not found</h1><p><a href="/">${escapeHtml(content.global.brand)}</a></p></noscript>`
  return head.replace('<div id="root"></div>', `<div id="root"></div>\n    ${body}`)
}

// ------------------------------------------------------------------ robots.txt and sitemap.xml

export function robotsTxt(content, { live = isLive() } = {}) {
  const origin = originOf(content)
  if (!live) return 'User-agent: *\nDisallow: /\n'
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n')
}

export function sitemapXml(content) {
  const origin = originOf(content)
  const entries = PUBLIC_PAGES
    .filter((page) => page.key !== 'testimonials' || content.testimonials.list.items.length)
    .map((page) => ({
      loc: `${origin}${page.path === '/' ? '/' : page.path}`,
      priority: page.path === '/' ? '1.0' : page.parent ? '0.6' : '0.8',
      changefreq: page.path === '/' ? 'weekly' : 'monthly',
    }))
  for (const person of visiblePeople(content)) {
    entries.push({ loc: `${origin}${ROUTES.experts}/${person.slug}`, priority: '0.5', changefreq: 'monthly' })
  }
  const body = entries.map((entry) => `  <url>\n    <loc>${escapeHtml(entry.loc)}</loc>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

// ------------------------------------------------------------------ the request handler

/** True for an address that is a page, robots.txt or sitemap.xml rather than the API. */
export function isPageRequest(req) {
  const pathname = new URL(req.url, 'http://local').pathname
  return (req.method === 'GET' || req.method === 'HEAD') && !pathname.startsWith('/api/') && pathname !== '/api'
}

function send(req, res, status, type, body, cache) {
  res.statusCode = status
  res.setHeader('Content-Type', type)
  res.setHeader('Cache-Control', cache)
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.end(req.method === 'HEAD' ? undefined : body)
}

// The CDN keeps a page for five minutes and refreshes it in the background, so
// visitors never wait for the server, and edits reach search engines within minutes.
const SHARED = 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400'
const SHORT = 'public, max-age=0, s-maxage=30, stale-while-revalidate=600'

export async function renderPage(req, res, { configured }) {
  const { content: loaded, fresh } = await loadContent({ configured })
  const content = loaded || DEFAULT_SITE_CONTENT
  const cache = fresh ? SHARED : SHORT
  try {
    let pathname
    try {
      pathname = decodeURI(new URL(req.url, 'http://local').pathname)
    } catch {
      return send(req, res, 400, 'text/plain; charset=utf-8', 'Bad address', SHORT)
    }
    const live = isLive() && !isVercelAddress(req)
    if (pathname === '/robots.txt') return send(req, res, 200, 'text/plain; charset=utf-8', robotsTxt(content, { live }), cache)
    if (pathname === '/sitemap.xml') return send(req, res, 200, 'application/xml; charset=utf-8', sitemapXml(content), cache)
    // A missing file is never a page.
    if (/\.[a-z0-9]{2,5}$/i.test(pathname)) return send(req, res, 404, 'text/plain; charset=utf-8', 'Not found', SHORT)
    // One address per page: /about/ becomes /about.
    if (pathname.length > 1 && pathname.endsWith('/')) {
      const search = new URL(req.url, 'http://local').search
      res.statusCode = 308
      res.setHeader('Location', `${pathname.replace(/\/+$/, '') || '/'}${search}`)
      res.setHeader('Cache-Control', SHARED)
      return res.end()
    }
    const page = findPage(pathname, content)
    const cacheFor = page?.kind === 'private' ? 'public, max-age=0, s-maxage=300' : cache
    return send(req, res, page ? 200 : 404, 'text/html; charset=utf-8', renderHtml(page, content, { live }), page ? cacheFor : SHORT)
  } catch (error) {
    // Never leave a visitor without the website: send the plain app.
    console.error('Pages: could not prepare the page:', error)
    return send(req, res, 200, 'text/html; charset=utf-8', readShell(), SHORT)
  }
}
