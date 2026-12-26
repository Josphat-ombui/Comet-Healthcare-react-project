// The line drawings and backgrounds that the website editor offers for a section. The website stores
// only the short names; the drawings themselves are in components/art.

import { molecules } from './molecules.js'

export const NO_DRAWING = 'none'

export const DRAWING_NAMES = {
  press: 'Tablet press',
  compress: 'Tablet press, close up',
  granulator: 'Granulator',
  dryer: 'Dryer',
  filling: 'Filling line',
  fill: 'Filling, close up',
  label: 'Labelling, close up',
  blister: 'Blister pack',
  cartons: 'Cartons on a belt',
  plan: 'Plan of the plant',
  tablets: 'Tablets',
  glass: 'Laboratory glass',
  paddle: 'Dissolution test',
  dissolution: 'Dissolution curve',
  titration: 'Titration',
  trace: 'Chromatogram',
  control: 'Control chart',
  stability: 'Stability chart',
  record: 'Batch record',
  schedule: 'Calendar',
  carbon: 'Carbon chain',
  lattice: 'Carbon rings',
  helix: 'DNA helix',
  ...Object.fromEntries(Object.entries(molecules).map(([name, { label }]) => [name, `${label} molecule`])),
}

/** Choices for a section, and for one entry of a list, which can also find its own drawing. */
export const SECTION_DRAWINGS = { [NO_DRAWING]: 'No drawing', ...DRAWING_NAMES }
export const ITEM_DRAWINGS = { '': 'Chosen by its name', ...SECTION_DRAWINGS }

// White words need a dark background and dark words a light one, so each section offers its own kind.
export const LIGHT_TONES = { white: 'White', tint: 'Soft tint' }
export const DARK_TONES = { deep: 'Dark panel', brand: 'Main colour' }

/** The background of a section, or its own when an unknown name was saved. */
export const toneOf = (tone, own) => {
  const choices = Object.hasOwn(DARK_TONES, own) ? DARK_TONES : LIGHT_TONES
  return Object.hasOwn(choices, tone) ? tone : own
}
