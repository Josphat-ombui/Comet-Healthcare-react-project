import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ScienceArt, { DRAWINGS } from '../src/components/art/ScienceArt.jsx'
import { molecules, moleculeIn } from '../src/lib/molecules.js'
import { products } from '../src/content/defaults/products.js'
import { services } from '../src/content/defaults/services.js'
import { serviceDrawing, stepDrawing } from '../src/lib/drawingFor.js'

describe('laboratory drawings', () => {
  it.each([...Object.keys(molecules), ...Object.keys(DRAWINGS)])('draws %s, hidden from screen readers', (kind) => {
    const { container } = render(<ScienceArt kind={kind} />)
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelectorAll('svg :is(path, rect, circle)').length).toBeGreaterThanOrEqual(3)
    expect(container.innerHTML).not.toMatch(/NaN|undefined/)
  })

  it('finds the molecule of every medicine in the range', () => {
    expect(products.range.items.map((item) => moleculeIn(item.generic)))
      .toEqual(['paracetamol', 'ibuprofen', 'cetirizine', 'chlorpheniramine', 'trimethoprim'])
    expect(moleculeIn('Sulphamethoxazole 200 mg')).toBe('sulfamethoxazole')
    expect(moleculeIn('Vitamin C')).toBeUndefined()
  })
})

describe('drawings chosen by words', () => {
  it('gives every step and service of the website its own drawing', () => {
    const steps = services.route.items.map((item) => stepDrawing(item.title))
    const kinds = services.list.items.map((item) => serviceDrawing(item.icon))
    expect(steps).toEqual(['granulator', 'dryer', 'compress', 'fill', 'label', 'blister'])
    expect(new Set(kinds).size).toBe(kinds.length)
    for (const kind of [...steps, ...kinds]) expect(DRAWINGS).toHaveProperty(kind)
    expect(stepDrawing('Something else')).toBeUndefined()
  })
})
