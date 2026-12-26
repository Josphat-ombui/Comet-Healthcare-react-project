import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import SceneArt, { SCENES } from '../src/components/SceneArt.jsx'
import { sceneFor } from '../src/lib/scenes.js'

const css = fs.readFileSync(path.resolve(import.meta.dirname, '../src/styles/scenes.css'), 'utf8')

describe('illustrated scenes', () => {
  it.each(Object.keys(SCENES))('draws %s in the colours of the profile, hidden from screen readers', (scene) => {
    const { container } = render(<SceneArt scene={scene} />)
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
    expect(container.innerHTML).not.toMatch(/NaN|undefined/)
    // No words, so nothing to translate and nothing that reads as a claim or a certificate.
    expect(container.querySelector('text')).toBeNull()
    const looks = [...new Set([...container.querySelectorAll('[class*="s-"]')].flatMap((node) => [...node.classList]).filter((name) => name.startsWith('s-')))]
    expect(looks.length).toBeGreaterThan(3)
    for (const look of looks) expect(css, look).toMatch(new RegExp(`\\.${look}[ ,]`))
  })

  it('chooses the scene by the page a card links to', () => {
    expect(['/book', '/people', '/contact?topic=cdmo', '/elsewhere', undefined].map((to) => SCENES[sceneFor(to)] && sceneFor(to)))
      .toEqual(['calendar', 'talk', 'letter', 'comet', 'comet'])
  })
})
