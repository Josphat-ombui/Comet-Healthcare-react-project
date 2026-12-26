import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import fs from 'node:fs'
import path from 'node:path'
import App from '../src/App.jsx'
import { BASES, COLOURS, contrast, hardToRead, NEW_PROFILE, profileTokens, readableColour } from '../src/content/colours.js'
import { contentProblems, resolveContent } from '../src/content/model.js'
import { cardColours, readableCard, THEMES, themeFor } from '../src/lib/theme.js'
import { THEME_PALETTES } from '../src/lib/prompts.js'

const css = (file) => fs.readFileSync(path.resolve(import.meta.dirname, '../src', file), 'utf8')
const tokens = (text) => Object.fromEntries([...text.matchAll(/(--color-[\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map(([, name, value]) => [name, value]))
const blue = tokens(css('index.css'))
const logo = { ...blue, ...tokens(css('styles/themes.css')) }
const red = { ...blue, ...tokens(css('styles/theme-red.css')) }
const corden = { ...blue, ...tokens(css('styles/theme-corden.css')) }

describe('website colours', () => {
  it('keeps words readable in every theme', () => {
    for (const [name, theme] of Object.entries({ blue, logo, red, corden })) {
      const c = (token) => theme[`--color-${token}`]
      const pairs = [
        ['#FFFFFF', c('primary')], ['#FFFFFF', c('primary-deeper')], [c('azure'), c('primary-deeper')],
        [c('primary-deeper'), c('on-deep')], [c('primary-deeper'), c('on-deep-hover')],
        ...['primary-50', 'primary-100', 'ice', 'cream', 'highlight'].flatMap((back) => [[c('primary'), c(back)], [c('ink'), c(back)], [c('slate'), c(back)]]),
      ]
      for (const [front, back] of pairs) expect(contrast(front, back), `${name}: ${front} on ${back}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it.each(['styles/themes.css', 'styles/theme-red.css', 'styles/theme-corden.css'])('leaves no blue behind in %s', (file) => {
    const own = tokens(css(file))
    const shared = /success|danger|warning/
    expect(Object.keys(blue).filter((token) => !shared.test(token) && !own[token])).toEqual([])
  })

  it('falls back to blue, and dresses the portal like the website', () => {
    const profile = { ...NEW_PROFILE, id: 'own-1', base: 'logo' }
    const at = (theme, url) => themeFor({ theme, profiles: [profile] }, url)
    expect(at('logo', '/products')).toEqual({ base: 'logo', profile: null })
    expect(at('own-1', '/products')).toEqual({ base: 'logo', profile })
    expect(at('logo', '/portal/admin')).toEqual({ base: 'logo', profile: null })
    expect(at('own-1', '/portal/admin')).toEqual({ base: 'logo', profile })
    for (const theme of ['toString', '', 'deleted']) expect(at(theme, '/')).toEqual({ base: 'blue', profile: null })
    expect(THEMES.blue).toBeTruthy()
  })
})

describe('colour profiles', () => {
  const own = (changes) => ({ ...NEW_PROFILE, id: 'own-1', name: 'Mine', ...changes })
  const LEADS = { main: 'primary', bright: 'primary-strong', dark: 'primary-deeper', accent: 'azure', highlight: 'highlight', tint: 'primary-50', page: 'ice', line: 'mist', ink: 'ink', slate: 'slate' }

  it('starts from the same colours as the built-in sets', () => {
    for (const [name, theme] of Object.entries({ blue, logo, red, corden })) {
      expect(BASES[name]).toEqual(Object.fromEntries(Object.entries(LEADS).map(([key, token]) => [key, theme[`--color-${token}`]])))
      const copy = profileTokens(own({ base: name }))
      expect(Object.keys(copy).filter((token) => !token.startsWith('highlight-'))).toEqual([])
      expect(hardToRead(own({ base: name }))).toEqual({})
    }
  })

  it('changes one colour and leaves the others', () => {
    const tokens = profileTokens(own({ accent: '#7ED957' }))
    expect(tokens).toMatchObject({ azure: '#7ED957', highlight: '#7ED957', 'on-deep': '#7ED957' })
    expect(tokens).not.toHaveProperty('primary')
    // Small icons and soft tints go with a new main colour, until they get one of their own.
    expect(profileTokens(own({ main: '#1E6B3A' }))['primary-50']).toBe('#EFF5F1')
    expect(profileTokens(own({ main: '#1E6B3A', tint: '#FFFFFF' }))['primary-50']).toBe('#FFFFFF')
  })

  it('only sets tokens that exist', () => {
    const all = own(Object.fromEntries(COLOURS.map(({ key }) => [key, '#123456'])))
    for (const token of Object.keys(profileTokens(all))) {
      expect(blue[`--color-${token}`] || css('styles/themes.css').includes(`var(--color-${token})`), token).toBeTruthy()
    }
  })

  it('keeps words on any highlight readable', () => {
    for (const accent of ['#FF8A00', '#7ED957', '#FFC0CB', '#40E0D0']) {
      const tokens = profileTokens(own({ accent }))
      for (const token of ['highlight-link', 'highlight-label', 'highlight-text']) expect(contrast(tokens[token], accent)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('warns about colours that are hard to read, and finds one that is not', () => {
    const bad = { main: '#FFD400', dark: '#F5A9B8', bright: '#FFFF99', accent: '#A00000', tint: '#777777', page: '#333333', ink: '#CCCCCC', slate: '#BBBBBB' }
    for (const [key, colour] of Object.entries(bad)) {
      const profile = own({ [key]: colour })
      expect(Object.keys(hardToRead(profile)), key).toContain(key)
      expect(hardToRead({ ...profile, [key]: readableColour(profile, key) }), key).not.toHaveProperty(key)
    }
  })

  it('picks a main colour that needs no further fixing', () => {
    for (const base of ['blue', 'logo', 'red']) for (const main of ['#39B86B', '#FFD400', '#FF8A00', '#40E0D0', '#FF69B4']) {
      const profile = own({ base, main })
      expect(hardToRead({ ...profile, main: readableColour(profile, 'main') }), `${base} ${main}`).toEqual({})
    }
  })

  it('refuses to publish anything that is not a colour, or has no name', () => {
    const problems = (profile) => contentProblems(resolveContent({ look: { profiles: [profile] } })).map(({ path: at }) => at)
    expect(problems(own({ main: '#1E6B3A' }))).toEqual([])
    expect(problems(own({ main: 'red;}', name: ' ' }))).toEqual(['look.profiles.0.name', 'look.profiles.0.main'])
    expect(profileTokens(own({ main: 'red;}' }))).not.toHaveProperty('primary')
  })
})

describe('chosen colours', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
    window.scrollTo = vi.fn()
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it.each([[{}, 'red'], [{ look: { theme: 'logo' } }, 'logo'], [{ look: { theme: 'blue' } }, 'blue']])('%j shows the %s theme', async (changes, theme) => {
    vi.stubGlobal('fetch', vi.fn(async (url) => ({ ok: true, status: 200, json: async () => (String(url).includes('/content/site') ? { changes } : {}) })))
    render(<MemoryRouter initialEntries={['/contact']}><App /></MemoryRouter>)
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe(theme))
  })
  it('shows a profile of the administrator', async () => {
    const changes = { look: { theme: 'own-1', profiles: [{ id: 'own-1', name: 'Green', base: 'logo', main: '#1E6B3A' }] } }
    vi.stubGlobal('fetch', vi.fn(async (url) => ({ ok: true, status: 200, json: async () => (String(url).includes('/content/site') ? { changes } : {}) })))
    const root = document.documentElement
    const { unmount } = render(<MemoryRouter initialEntries={['/contact']}><App /></MemoryRouter>)
    await waitFor(() => expect(root.style.getPropertyValue('--color-primary')).toBe('#1E6B3A'))
    expect(root.dataset.theme).toBe('logo')
    expect(root.hasAttribute('data-own-colours')).toBe(true)
    unmount()
    expect(root.style.getPropertyValue('--color-primary')).toBe('')
  })
})

describe('CordenPharma colours', () => {
  it('uses only the colours of cordenpharma.com and their tints', () => {
    const allowed = new Set(['#293E84', '#009DE0', '#A6C236', '#E7F6FD', '#FFFFFF', '#D2E8F6', '#B0E0F5', '#80CFF0'])
    for (const [token, colour] of Object.entries(tokens(css('styles/theme-corden.css')))) expect(allowed.has(colour.toUpperCase()), `${token} ${colour}`).toBe(true)
    expect(THEMES.corden.swatches).toEqual(['#293E84', '#009DE0', '#A6C236'])
  })
})

describe('pop-up cards and the website colours', () => {
  it('have a readable set for every built-in theme', () => {
    expect(Object.keys(THEME_PALETTES).sort()).toEqual(Object.keys(THEMES).sort())
    for (const [name, palette] of Object.entries(THEME_PALETTES)) expect(readableCard(palette), name).toBe(true)
  })

  it('follow the website unless that is switched off', () => {
    expect(cardColours({ theme: 'corden', profiles: [] })).toBe(THEME_PALETTES.corden)
    expect(cardColours({ theme: 'red', cardsFollow: true, profiles: [] })).toBe(THEME_PALETTES.red)
    expect(cardColours({ theme: 'corden', cardsFollow: false, profiles: [] })).toBeNull()
    expect(cardColours({ theme: 'gone', profiles: [] })).toBe(THEME_PALETTES.blue)
  })

  it('wear own colours only when their words stay readable', () => {
    const fine = { ...NEW_PROFILE, id: 'own-1', name: 'Mine', base: 'corden', main: '#1E6B3A', dark: '#123D24' }
    const palette = cardColours({ theme: 'own-1', profiles: [fine] })
    expect(palette).toMatchObject({ a: '#123D24', b: '#1E6B3A', hi: '#A6C236' })
    const pale = { ...fine, dark: '#CEE0F4' }
    expect(cardColours({ theme: 'own-1', profiles: [pale] })).toBe(THEME_PALETTES.corden)
  })
})
