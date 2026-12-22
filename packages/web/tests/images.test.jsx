import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { DEFAULT_SITE_CONTENT } from '../src/content/index.js'

const publicDir = path.resolve(import.meta.dirname, '../public')

function imagePaths(value, found = new Set()) {
  if (typeof value === 'string') {
    if (/^\/images\/.+\.\w+$/.test(value)) found.add(value)
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((item) => imagePaths(item, found))
  }
  return found
}

describe('site images', () => {
  const used = [...imagePaths(DEFAULT_SITE_CONTENT)]

  it('finds the images the pages use', () => {
    expect(used.length).toBeGreaterThan(20)
  })

  it('has a file for every image the pages use', () => {
    expect(used.filter((src) => !fs.existsSync(path.join(publicDir, src)))).toEqual([])
  })

  it('keeps every photo small enough for the free hosting plan', () => {
    const large = fs.readdirSync(path.join(publicDir, 'images'), { recursive: true })
      .filter((name) => fs.statSync(path.join(publicDir, 'images', name)).size > 600_000)
    expect(large).toEqual([])
  })

  it('has phone and desktop versions of every gallery photo', () => {
    const missing = used
      .filter((src) => /^\/images\/gallery\/[^/]+\.jpe?g$/i.test(src))
      .flatMap((src) => [640, 1080].map((w) => src.replace(/\.jpe?g$/i, `-${w}.webp`)))
      .filter((src) => !fs.existsSync(path.join(publicDir, src)))
    expect(missing).toEqual([])
  })
})
