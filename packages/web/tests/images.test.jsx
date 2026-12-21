import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import * as extras from '../src/lib/pageExtras.js'
import * as media from '../src/lib/media.js'
import { DEFAULT_SITE_CONTENT } from '../../api/lib/content.js'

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
  const used = [...imagePaths([{ ...extras }, { ...media }, DEFAULT_SITE_CONTENT])]

  it('finds the images the pages use', () => {
    expect(used.length).toBeGreaterThan(20)
  })

  it('has a file for every image the pages use', () => {
    expect(used.filter((src) => !fs.existsSync(path.join(publicDir, src)))).toEqual([])
  })

  it('has phone and desktop versions of every gallery photo', () => {
    const missing = used
      .filter((src) => /^\/images\/gallery\/[^/]+\.jpe?g$/i.test(src))
      .flatMap((src) => [640, 1080].map((w) => src.replace(/\.jpe?g$/i, `-${w}.webp`)))
      .filter((src) => !fs.existsSync(path.join(publicDir, src)))
    expect(missing).toEqual([])
  })
})
