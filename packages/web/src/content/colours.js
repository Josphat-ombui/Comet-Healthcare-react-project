// Colour profiles: sets of colours an administrator makes in the website editor. Each starts from a
// built-in set and keeps only the colours that were changed. Used by the browser and the API.

/** Same values as index.css (blue), styles/themes.css (logo), styles/theme-red.css (red) and styles/theme-corden.css (corden), checked by tests. */
export const BASES = {
  blue: { main: '#0052CC', bright: '#007BFF', dark: '#002B66', accent: '#6FD3FF', highlight: '#D7E7FF', tint: '#EAF2FF', page: '#F3F8FF', line: '#DDE7F5', ink: '#0B1B33', slate: '#52627E' },
  logo: { main: '#CC1218', bright: '#EE1D23', dark: '#A30E14', accent: '#FFF101', highlight: '#FFF101', tint: '#FEF1F1', page: '#FFF9EC', line: '#F1E0DC', ink: '#2A1012', slate: '#6B5355' },
  red: { main: '#C0142B', bright: '#DB1F39', dark: '#231C1E', accent: '#FFD65C', highlight: '#F8E9E9', tint: '#FBF1F1', page: '#F6F4F3', line: '#E2DCDA', ink: '#1F181A', slate: '#5E5457' },
  corden: { main: '#293E84', bright: '#009DE0', dark: '#293E84', accent: '#A6C236', highlight: '#E7F6FD', tint: '#E7F6FD', page: '#E7F6FD', line: '#D2E8F6', ink: '#293E84', slate: '#293E84' },
}

/** The colours of a profile, in the order the editor shows them. */
export const COLOURS = [
  { key: 'main', name: 'Main colour', desc: 'Buttons, links and icons' },
  { key: 'accent', name: 'Highlight', desc: 'Stands out: bright panels, and small words and buttons on dark panels' },
  { key: 'dark', name: 'Dark panels', desc: 'Large blocks with white words' },
  { key: 'bright', name: 'Bright details', desc: 'Small icons, stars and links under the mouse', auto: true },
  { key: 'tint', name: 'Soft tint', desc: 'Behind icons and labels', auto: true },
  { key: 'page', name: 'Light background', desc: 'Pale sections of a page' },
  { key: 'line', name: 'Lines', desc: 'Borders of cards and boxes' },
  { key: 'ink', name: 'Headings and words', desc: 'The darkest words' },
  { key: 'slate', name: 'Softer words', desc: 'Descriptions and small print' },
]

export const MAX_PROFILES = 20
export const NEW_PROFILE = { id: '', name: '', base: 'logo', ...Object.fromEntries(COLOURS.map(({ key }) => [key, ''])) }

export const isColour = (value) => /^#[0-9a-f]{6}$/i.test(value)

export const baseOf = (profile) => (Object.hasOwn(BASES, profile.base) ? profile.base : 'blue')

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/** `hex` with `share` (0 to 1) of `other` mixed in. */
export function mix(hex, other, share) {
  const b = channels(other)
  return `#${channels(hex).map((value, i) => Math.round(value + (b[i] - value) * share).toString(16).padStart(2, '0')).join('')}`.toUpperCase()
}

const light = (hex) => {
  const [r, g, b] = channels(hex).map((c) => c / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast between two colours, from 1 to 21. */
export function contrast(a, b) {
  const [low, high] = [light(a), light(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

const WHITE = '#FFFFFF'
const BLACK = '#000000'
const READABLE = 4.5
// Colours also used for words, and the contrast with white that keeps them readable on pale tints.
const WORDS = ['main', 'ink', 'slate']
const ON_TINTS = 5.2

const chosen = (profile, key) => (isColour(profile[key]) ? profile[key].toUpperCase() : '')

/** What `key` is while nobody has chosen it: the built-in colour, or one that goes with a new main colour. */
export function standardColour(profile, key) {
  const main = chosen(profile, 'main')
  if (main && key === 'bright') return mix(main, WHITE, 0.12)
  if (main && key === 'tint') return mix(main, WHITE, 0.93)
  return BASES[baseOf(profile)][key]
}

export const colourOf = (profile, key) => chosen(profile, key) || standardColour(profile, key)

/** The CSS colour tokens a profile changes. Colours nobody touched stay exactly as in the built-in set. */
export function profileTokens(profile) {
  const c = Object.fromEntries(COLOURS.map(({ key }) => [key, colourOf(profile, key)]))
  const changed = (key) => c[key] !== BASES[baseOf(profile)][key]
  const highlight = changed('accent') ? c.accent : BASES[baseOf(profile)].highlight
  const onHighlight = (colour) => (contrast(colour, highlight) >= READABLE ? colour : c.ink)
  return {
    ...(changed('main') && { primary: c.main, secondary: c.main, 'secondary-dark': mix(c.main, BLACK, 0.2) }),
    ...(changed('bright') && { 'primary-strong': c.bright, 'primary-light': c.bright, 'secondary-light': c.bright, sky: c.bright }),
    ...(changed('dark') && {
      'primary-deeper': c.dark, 'primary-dark': c.dark, navy: mix(c.dark, BLACK, 0.4), 'navy-soft': mix(c.dark, BLACK, 0.2),
      dark: mix(c.dark, BLACK, 0.4), 'dark-light': mix(c.dark, BLACK, 0.2),
    }),
    ...(changed('accent') && { azure: c.accent, highlight: c.accent, 'on-deep': c.accent, 'on-deep-hover': WHITE }),
    ...((changed('tint') || changed('main')) && {
      'primary-50': c.tint, 'primary-100': mix(c.tint, c.main, 0.06), 'primary-200': mix(c.tint, c.main, 0.18), 'primary-300': mix(c.tint, c.main, 0.45),
      accent: mix(c.tint, c.main, 0.06),
    }),
    ...(changed('page') && {
      ice: c.page, 'ice-dark': mix(c.page, c.ink, 0.06), cream: mix(c.page, WHITE, 0.5), 'cream-dark': mix(c.page, c.ink, 0.04),
      stone: mix(c.page, c.ink, 0.03), 'stone-soft': mix(c.page, c.ink, 0.08),
    }),
    ...(changed('line') && { mist: c.line }),
    ...(changed('ink') && { ink: c.ink }),
    ...(changed('slate') && { slate: c.slate }),
    // Words on a highlight panel turn dark when their own colour would be hard to read there.
    'highlight-link': onHighlight(c.main),
    'highlight-label': onHighlight(c.dark),
    'highlight-text': onHighlight(c.slate),
  }
}

// What each colour must be readable with. `fix` is the direction that helps.
const CHECKS = {
  main: { fix: BLACK, message: 'White words on this colour are hard to read. Choose a darker one.', ok: (c) => contrast(c.main, WHITE) >= READABLE },
  dark: { fix: BLACK, message: 'White words on this colour are hard to read. Choose a darker one.', ok: (c) => contrast(c.dark, mix(WHITE, c.dark, 0.15)) >= READABLE },
  bright: { fix: BLACK, message: 'This colour is hard to see on white. Choose a darker one.', ok: (c) => contrast(c.bright, WHITE) >= 3 },
  ink: { fix: BLACK, message: 'These words are hard to read on white. Choose a darker colour.', ok: (c) => contrast(c.ink, WHITE) >= READABLE },
  slate: { fix: BLACK, message: 'These words are hard to read on white. Choose a darker colour.', ok: (c) => contrast(c.slate, WHITE) >= READABLE },
  accent: {
    fix: WHITE,
    message: 'This colour is hard to read on the dark panels, or dark words on it are. Choose a lighter one.',
    // Without a readable dark panel or dark words no highlight can pass, and those have their own warning.
    ok: (c) => (!CHECKS.dark.ok(c) || contrast(c.accent, c.dark) >= READABLE) && (!CHECKS.ink.ok(c) || contrast(c.accent, c.ink) >= READABLE),
  },
}
for (const key of ['tint', 'page']) {
  CHECKS[key] = {
    fix: WHITE,
    message: 'Words on this background are hard to read. Choose a lighter one.',
    ok: (c) => WORDS.every((words) => !CHECKS[words].ok(c) || contrast(c[words], c[key]) >= READABLE),
  }
}

const allColours = (profile) => Object.fromEntries(COLOURS.map(({ key }) => [key, colourOf(profile, key)]))

/** What is hard to read in a profile, as { colour key: message }. */
export function hardToRead(profile) {
  const c = allColours(profile)
  return Object.fromEntries(Object.entries(CHECKS).filter(([, check]) => !check.ok(c)).map(([key, { message }]) => [key, message]))
}

/** The nearest darker or lighter version of `key` that can be read. */
export function readableColour(profile, key) {
  const c = allColours(profile)
  const { ok, fix } = CHECKS[key]
  for (let share = 0; share <= 1; share += 0.04) {
    const colour = mix(c[key], fix, share)
    if (ok({ ...c, [key]: colour }) && (!WORDS.includes(key) || contrast(colour, WHITE) >= ON_TINTS)) return colour
  }
  return fix
}

/** The profile with every colour that is hard to read put right, for pages where people work. */
export function readableProfile(profile) {
  let next = profile
  // Putting one colour right can solve or show another, so look again a few times.
  for (let round = 0; round < 4; round += 1) {
    const wrong = Object.keys(hardToRead(next))
    if (!wrong.length) break
    for (const key of wrong) if (hardToRead(next)[key]) next = { ...next, [key]: readableColour(next, key) }
  }
  return next
}
