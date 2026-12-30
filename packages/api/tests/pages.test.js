import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_SITE_CONTENT } from '../../web/src/content/index.js'
import { contentProblems, resolveContent } from '../../web/src/content/model.js'
import { PUBLIC_PAGES } from '../../web/src/lib/navigation.js'
import { findPage, isPageRequest, isVercelAddress, renderHtml, renderPage, robotsTxt, shorten, sitemapXml } from '../lib/pages.js'

const D = DEFAULT_SITE_CONTENT
const page = (path, content = D, options = { live: true }) => renderHtml(findPage(path, content), content, options)

/** Call the page handler the way the host does, and collect what it sends. */
function request(url, content) {
  return new Promise((resolve) => {
    const headers = {}
    const res = {
      statusCode: 200,
      setHeader: (key, value) => { headers[key.toLowerCase()] = value },
      end: (body) => resolve({ status: res.statusCode, headers, body: body || '' }),
    }
    void content
    renderPage({ url, method: 'GET' }, res, { configured: false })
  })
}

test('each public page has its own title, description and address', () => {
  const titles = new Set()
  for (const { path, key } of PUBLIC_PAGES) {
    const html = page(path)
    const title = html.match(/<title>([^<]+)<\/title>/)[1]
    titles.add(title)
    assert.match(html, new RegExp(`<link rel="canonical" href="https://comethealthcares.com${path === '/' ? '/' : path}" />`), path)
    assert.match(html, /<meta name="robots" content="index, follow/, path)
    assert.ok(html.includes(`content="${D[key].seo.description.replace(/&/g, '&amp;')}"`) || html.includes('…'), path)
    assert.equal((html.match(/<title>/g) || []).length, 1, `${path} has one title`)
    assert.equal((html.match(/rel="canonical"/g) || []).length, 1, `${path} has one canonical address`)
  }
  assert.equal(titles.size, PUBLIC_PAGES.length)
})

test('search engine titles and descriptions fit in a Google result', () => {
  for (const { path } of PUBLIC_PAGES) {
    const html = page(path)
    const title = html.match(/<title>([^<]+)<\/title>/)[1].replace(/&amp;/g, '&')
    const description = html.match(/<meta name="description" content="([^"]+)"/)[1]
    assert.ok(title.length <= 65, `${path}: ${title}`)
    assert.ok(description.length >= 70 && description.length <= 165, `${path}: ${description}`)
  }
})

test('a person has a page of their own with a profile in structured data', () => {
  const person = D.experts.profiles.items[0]
  const html = page(`/people/${person.slug}`)
  assert.match(html, new RegExp(`<title>${person.name.replace(/'/g, "'")}`))
  assert.match(html, /"@type":"Person"/)
  assert.match(html, /"@type":"ProfilePage"/)
  assert.match(html, /"@type":"BreadcrumbList"/)
  assert.equal(findPage('/people/nobody-by-this-name', D), null)
})

test('structured data names the company once and is valid JSON', () => {
  const html = page('/contact')
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
  const organization = data['@graph'].find((node) => node['@type'] === 'Organization')
  assert.equal(organization.name, 'Comet Healthcare Ltd')
  assert.equal(organization.url, 'https://comethealthcares.com/')
  assert.equal(organization.address.addressLocality, 'Machakos')
  assert.equal(organization.address.addressCountry, 'KE')
  assert.ok(data['@graph'].some((node) => node['@type'] === 'ContactPage'))
})

test('the words of a page are readable without scripts', () => {
  const html = page('/about')
  assert.match(html, /<noscript><header><nav>/)
  assert.ok(html.includes(`<h1>${D.about.hero.title}</h1>`))
  assert.ok(html.includes(`<h2>${D.about.story.title}</h2>`))
  const hidden = resolveContent({ layout: { about: { hidden: ['story'], order: [] } } })
  assert.ok(!page('/about', hidden).includes(`<h2>${D.about.story.title}</h2>`))
})

test('words from the editor are escaped', () => {
  const content = resolveContent({ about: { seo: { title: 'Us & "them" <script>' } } })
  const html = page('/about', content)
  assert.ok(html.includes('<title>Us &amp; &quot;them&quot; &lt;script&gt; | Comet Healthcare</title>'))
  assert.ok(!html.includes('<script>alert'))
})

test('sign-in pages and unknown addresses are kept out of search results', () => {
  assert.match(page('/portal'), /noindex/)
  assert.match(page('/login'), /noindex/)
  assert.doesNotMatch(page('/login'), /rel="canonical"/)
  assert.equal(findPage('/no-such-page', D), null)
  assert.match(renderHtml(null, D, { live: true }), /<title>Page not found/)
  // Preview deployments are never listed.
  assert.match(page('/', D, { live: false }), /noindex/)
})

test('the address alias and a trailing slash lead to one address', () => {
  assert.match(page('/purpose'), /rel="canonical" href="https:\/\/comethealthcares.com\/our-purpose"/)
})

test('search engine codes and the website address come from the editor', () => {
  const content = resolveContent({ search: {
    google: '<meta name="google-site-verification" content="abc123XYZ_-def" />',
    bing: 'B1C2D3E4F5',
    address: 'https://www.comethealthcares.com/',
    image: '/images/gallery/DSC_3205.jpg',
  } })
  const html = page('/', content)
  assert.match(html, /<meta name="google-site-verification" content="abc123XYZ_-def" \/>/)
  assert.match(html, /<meta name="msvalidate.01" content="B1C2D3E4F5" \/>/)
  assert.match(html, /rel="canonical" href="https:\/\/www.comethealthcares.com\/"/)
  assert.match(html, /og:image" content="https:\/\/www.comethealthcares.com\/images\/gallery\/DSC_3205.jpg"/)
  assert.match(sitemapXml(content), /<loc>https:\/\/www.comethealthcares.com\/about<\/loc>/)
  assert.deepEqual(contentProblems(content).filter((problem) => problem.path.startsWith('search.')), [])
  const wrong = resolveContent({ search: { google: 'not a code!', address: 'comethealthcares.com' } })
  assert.deepEqual(contentProblems(wrong).map((problem) => problem.path).filter((path) => path.startsWith('search.')), ['search.google', 'search.address'])
})

test('robots.txt points to the sitemap, which lists every page and person', () => {
  assert.match(robotsTxt(D, { live: true }), /Sitemap: https:\/\/comethealthcares.com\/sitemap.xml/)
  assert.match(robotsTxt(D, { live: false }), /Disallow: \//)
  const xml = sitemapXml(D)
  for (const { path, key } of PUBLIC_PAGES) {
    if (key === 'testimonials') continue
    assert.ok(xml.includes(`<loc>https://comethealthcares.com${path === '/' ? '/' : path}</loc>`), path)
  }
  for (const person of D.experts.profiles.items) assert.ok(xml.includes(`/people/${person.slug}</loc>`), person.slug)
  assert.ok(!xml.includes('/portal'))
})

test('the home page asks for its first photo before the scripts run', () => {
  assert.match(page('/'), /<link rel="preload" as="image" href="\/images\/gallery\/DSC_\d+\.jpg" imagesrcset="[^"]+-640\.webp 640w/)
  assert.doesNotMatch(page('/about'), /rel="preload" as="image"/)
})

test('the handler answers pages, files and the API apart', async () => {
  assert.equal(isPageRequest({ url: '/about', method: 'GET' }), true)
  assert.equal(isPageRequest({ url: '/api/content/site', method: 'GET' }), false)
  assert.equal(isPageRequest({ url: '/contact', method: 'POST' }), false)
  const home = await request('/')
  assert.equal(home.status, 200)
  assert.match(home.headers['cache-control'], /s-maxage=300/)
  assert.equal((await request('/no-such-page')).status, 404)
  assert.equal((await request('/assets/missing.js')).status, 404)
  const slash = await request('/about/?x=1')
  assert.equal(slash.status, 308)
  assert.equal(slash.headers.location, '/about?x=1')
  assert.match((await request('/robots.txt')).body, /User-agent/)
  assert.match((await request('/sitemap.xml')).headers['content-type'], /xml/)
  assert.equal((await request('/%E0%A4%A')).status, 400)
})

test('descriptions are cut at a whole word', () => {
  assert.equal(shorten('one two three', 9), 'one two…')
  assert.equal(shorten('short'), 'short')
})

test('the Vercel copy asks search engines not to index it', () => {
  assert.equal(isVercelAddress({ headers: { host: 'comethealthcares.vercel.app' } }), true)
  assert.equal(isVercelAddress({ headers: { host: 'comethealthcares.vercel.app:443' } }), true)
  assert.equal(isVercelAddress({ headers: { host: 'comethealthcares.com' } }), false)
  assert.equal(isVercelAddress({ headers: {} }), false)
})
