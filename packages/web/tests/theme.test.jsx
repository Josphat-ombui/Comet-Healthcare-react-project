import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import fs from 'node:fs'
import path from 'node:path'
import App from '../src/App.jsx'
import { THEMES, themeFor } from '../src/lib/theme.js'

const css = (file) => fs.readFileSync(path.resolve(import.meta.dirname, '../src', file), 'utf8')
const tokens = (text) => Object.fromEntries([...text.matchAll(/(--color-[\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map(([, name, value]) => [name, value]))
const blue = tokens(css('index.css'))
const logo = { ...blue, ...tokens(css('styles/themes.css')) }

const light = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe('website colours', () => {
  it('keeps words readable in every theme', () => {
    for (const [name, theme] of Object.entries({ blue, logo })) {
      const c = (token) => theme[`--color-${token}`]
      const pairs = [
        ['#FFFFFF', c('primary')], ['#FFFFFF', c('primary-deeper')], [c('azure'), c('primary-deeper')],
        [c('primary-deeper'), c('on-deep')], [c('primary-deeper'), c('on-deep-hover')],
        ...['primary-50', 'primary-100', 'ice', 'cream', 'highlight'].flatMap((back) => [[c('primary'), c(back)], [c('ink'), c(back)], [c('slate'), c(back)]]),
      ]
      for (const [front, back] of pairs) expect(contrast(front, back), `${name}: ${front} on ${back}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('leaves no blue behind in the logo theme', () => {
    const own = tokens(css('styles/themes.css'))
    const shared = /success|danger|warning/
    expect(Object.keys(blue).filter((token) => !shared.test(token) && !own[token])).toEqual([])
  })

  it('falls back to blue, and keeps the portal blue', () => {
    expect(themeFor('logo', '/products')).toBe('logo')
    expect(themeFor('logo', '/portal/admin')).toBe('blue')
    expect(themeFor('toString', '/')).toBe('blue')
    expect(THEMES.blue).toBeTruthy()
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

  it.each([[{}, 'blue'], [{ look: { theme: 'logo' } }, 'logo']])('%j shows the %s theme', async (changes, theme) => {
    vi.stubGlobal('fetch', vi.fn(async (url) => ({ ok: true, status: 200, json: async () => (String(url).includes('/content/site') ? { changes } : {}) })))
    render(<MemoryRouter initialEntries={['/contact']}><App /></MemoryRouter>)
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe(theme))
  })
})
