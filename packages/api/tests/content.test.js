import { test } from 'node:test'
import assert from 'node:assert/strict'
import { siteDraftSchema } from '../lib/validation.js'
import { changedParts, DEFAULT_SITE_CONTENT, resolveContent, uploadedPhotoIds } from '../lib/content.js'
import { imageType, scanGallery, webpForGalleryUrl } from '../lib/media.js'
import { publicExperts, SEED_EXPERTS, withProfile } from '../../web/src/lib/experts.js'

const accepts = (changes) => siteDraftSchema.safeParse({ changes, revision: 0 }).success

test('a draft is a plain object with bounded texts and lists', () => {
  assert.equal(accepts({ home: { hero: { title: 'Expert guidance', slides: [{ image: '/images/gallery/DSC_3017.jpg', alt: 'Plant' }] } } }), true)
  assert.equal(accepts([]), false)
  assert.equal(accepts('nope'), false)
  assert.equal(accepts(null), false)
  assert.equal(accepts({ note: 'a'.repeat(20001) }), false)
  assert.equal(accepts({ items: Array.from({ length: 501 }, () => 1) }), false)
  assert.equal(siteDraftSchema.safeParse({ changes: {}, revision: -1 }).success, false)
})

test('a draft cannot carry prototype-polluting keys', () => {
  // JSON.parse creates these as own keys; an object literal would only set the prototype.
  assert.equal(accepts(JSON.parse('{"home":{"__proto__":{"hacked":true}}}')), false)
  assert.equal(accepts(JSON.parse('{"home":{"constructor":{"prototype":{"x":1}}}}')), false)
  assert.equal(resolveContent(JSON.parse('{"__proto__":{"polluted":true}}')).polluted, undefined)
  assert.equal({}.polluted, undefined)
})

test('a version names the parts of the website it changed', () => {
  assert.deepEqual(changedParts({}, { home: { hero: { title: 'New' } }, layout: { about: { hidden: ['values'] } } }), ['home', 'about'])
  assert.deepEqual(changedParts({}, { home: { hero: { title: DEFAULT_SITE_CONTENT.home.hero.title } } }), [])
})

test('uploaded photos are found wherever they are used', () => {
  const ids = uploadedPhotoIds({ a: [{ image: '/api/content/photos/abc' }], b: '/api/content/photos/d-e_f', c: '/images/gallery/DSC_1.jpg' })
  assert.deepEqual([...ids], ['abc', 'd-e_f'])
})

test('a file is a photo by its content, not its name', () => {
  const pad = Buffer.alloc(16)
  assert.equal(imageType(Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), pad])), 'image/jpeg')
  assert.equal(imageType(Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), pad])), 'image/png')
  assert.equal(imageType(Buffer.from('RIFF0000WEBPVP8 ')), 'image/webp')
  assert.equal(imageType(Buffer.from('<svg onload="alert(1)"></svg>')), null)
  assert.equal(imageType(Buffer.from('<!doctype html><script>')), null)
  assert.equal(imageType(Buffer.alloc(0)), null)
})

test('the photo picker lists originals once, without their generated versions', () => {
  const photos = scanGallery()
  assert.ok(photos.length > 20)
  assert.ok(photos.every((photo) => !/-\d+\.webp$/.test(photo.url)))
  assert.equal(webpForGalleryUrl('/images/gallery/DSC_3017.jpg'), '/images/gallery/DSC_3017-1080.webp')
  assert.equal(webpForGalleryUrl('/images/team/peter-asingo.jpg'), '')
  assert.equal(webpForGalleryUrl('/images/gallery/DSC_3017-1080.webp'), '')
})

test('a specialist shows edited details but keeps the booking record’s id and address', () => {
  const site = resolveContent({})
  const old = { id: 'provider-42', slug: 'dr-grace-odhiambo', name: 'Legacy demo placeholder', image: '/x.jpg', active: true }
  const shown = withProfile(old, site)
  assert.equal(shown.id, 'provider-42')
  assert.equal(shown.slug, 'dr-grace-odhiambo')
  assert.equal(shown.name, 'Dr. George Wafula')
  assert.equal(publicExperts(site).length, 8)
  assert.ok(SEED_EXPERTS.every((expert) => expert.days.length && Number.isInteger(expert.yearsExperience)))
})
