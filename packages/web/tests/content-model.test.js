import { describe, expect, it } from 'vitest'
import { DEFAULT_SITE_CONTENT, PAGE_KEYS } from '../src/content/index.js'
import {
  contentLeaves, contentProblems, diffContent, getAt, resolveContent, setAt, unsupportedClaims,
} from '../src/content/model.js'
import { orderSections } from '../src/components/PageSections.jsx'

const edit = (path, value) => setAt(DEFAULT_SITE_CONTENT, path, value)
const problemAt = (path, value) => contentProblems(edit(path, value)).find((item) => item.path === path)

describe('website content', () => {
  it('keeps only what differs and rebuilds the rest', () => {
    const edited = edit('home.hero.title', 'A new title')
    expect(diffContent(edited)).toEqual({ home: { hero: { title: 'A new title' } } })
    expect(resolveContent(diffContent(edited))).toEqual(edited)
    expect(diffContent(DEFAULT_SITE_CONTENT)).toEqual({})
  })

  it('always gives pages a complete tree, whatever was saved', () => {
    const damaged = {
      home: { hero: 'not an object', trust: { items: [{ title: 'Only a title' }, 'text', null], partners: 'none' } },
      global: { phone: 42, unknown: 'x' },
      ...JSON.parse('{"__proto__":{"polluted":true}}'),
    }
    const site = resolveContent(damaged)
    expect(site.home.hero).toEqual(DEFAULT_SITE_CONTENT.home.hero)
    expect(site.home.trust.items).toEqual([{ icon: '', title: 'Only a title', desc: '' }])
    expect(site.home.trust.partners).toEqual(DEFAULT_SITE_CONTENT.home.trust.partners)
    expect(site.global).toEqual(DEFAULT_SITE_CONTENT.global)
    expect({}.polluted).toBeUndefined()
  })

  it('keeps an emptied list and an emptied text empty', () => {
    const edited = resolveContent({ home: { trust: { partners: [], eyebrow: '' } } })
    expect(edited.home.trust.partners).toEqual([])
    expect(edited.home.trust.eyebrow).toBe('')
  })

  it('has nothing to fix in the original content', () => {
    expect(contentProblems(DEFAULT_SITE_CONTENT)).toEqual([])
    expect(unsupportedClaims(DEFAULT_SITE_CONTENT)).toEqual([])
  })

  it('refuses unsafe links and photos from elsewhere', () => {
    for (const link of ['javascript:alert(1)', '//evil.example', 'data:text/html,x', '/\\evil.example', 'comet.co.ke']) {
      expect(problemAt('home.hero.primary.to', link), link).toBeTruthy()
    }
    for (const link of ['/book', '#specialists', 'https://example.com/a?b=c', 'mailto:a@example.com', 'tel:+254 700 000 000']) {
      expect(problemAt('home.hero.primary.to', link), link).toBeFalsy()
    }
    expect(problemAt('home.hero.image', 'https://example.com/x.jpg')).toBeTruthy()
    expect(problemAt('home.hero.image', '/api/content/photos/abc')).toBeFalsy()
  })

  it('refuses to empty what every page needs', () => {
    for (const path of ['global.brand', 'global.email', 'global.phone', 'experts.profiles.items.0.name']) {
      expect(problemAt(path, ' ') || problemAt(path, ''), path).toBeTruthy()
    }
  })

  it('points out certificates Comet does not hold', () => {
    expect(unsupportedClaims(edit('home.trust.items.0.title', 'ISO 9001:2015 certified'))).toHaveLength(1)
    expect(unsupportedClaims(edit('home.trust.items.0.title', 'HAZMAT approved'))).toHaveLength(1)
    for (const claim of ['PPB Certified', 'GMP Compliant', 'cGMP-aligned facility', 'Fully licensed by the Pharmacy & Poisons Board']) {
      expect(unsupportedClaims(edit('footer.credentials', claim)), claim).toHaveLength(1)
    }
    expect(unsupportedClaims(DEFAULT_SITE_CONTENT)).toEqual([])
  })

  it('puts sections in the chosen order and new ones where they belong', () => {
    expect(orderSections(['a', 'b', 'c', 'd'], ['c', 'a'])).toEqual(['c', 'd', 'a', 'b'])
    expect(orderSections(['a', 'b'], [])).toEqual(['a', 'b'])
    expect(orderSections(['a', 'b'], ['gone', 'b', 'a'])).toEqual(['b', 'a'])
  })

  it('holds only text, switches and lists', () => {
    for (const [path, value] of contentLeaves(DEFAULT_SITE_CONTENT)) expect(['string', 'boolean'], path).toContain(typeof value)
    expect(Object.keys(DEFAULT_SITE_CONTENT.layout)).toEqual(PAGE_KEYS)
    expect(getAt(DEFAULT_SITE_CONTENT, 'home.missing.title')).toBeUndefined()
  })
})
