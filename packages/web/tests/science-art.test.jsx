import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ScienceArt, { DRAWINGS } from '../src/components/art/ScienceArt.jsx'
import { molecules, moleculeIn } from '../src/lib/molecules.js'
import { products } from '../src/content/defaults/products.js'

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
