// What a pop-up card can look like and when it comes. The website stores only the short names
// ("pulse", "right", "40"), so the editor and the cards both read their meaning here.
//
// The colours of a set: `a`, `b` and `c` make the gradient and are dark enough for white words,
// `hi` is the bright colour of drawings and buttons on it, `tint` is the paper and `deep` the ink.
// tests/prompts.test.jsx checks that every pair can be read.

export const PALETTES = {
  comet: { name: 'Comet blue', a: '#002B66', b: '#0052CC', c: '#00749A', hi: '#7FE3FF', tint: '#EAF5FF', deep: '#002B66' },
  ruby: { name: 'Ruby', a: '#4A0D2B', b: '#A3153F', c: '#C93038', hi: '#FFB3A7', tint: '#FFF0EE', deep: '#3D0A22' },
  navy: { name: 'Navy and gold', a: '#0B2A5B', b: '#14458C', c: '#1F5FAE', hi: '#FFD166', tint: '#F5F8FF', deep: '#0B2347' },
  coral: { name: 'Coral and peach', a: '#8E2A1E', b: '#B93727', c: '#BD4A1F', hi: '#FFD9A8', tint: '#FFF4EA', deep: '#5A1A12' },
  teal: { name: 'Teal and lemon', a: '#053B3F', b: '#0A6066', c: '#0B7A75', hi: '#E9F871', tint: '#EEFBF8', deep: '#06343A' },
  indigo: { name: 'Indigo and silver', a: '#2C2F6B', b: '#4A4FB0', c: '#6A5FC7', hi: '#D7DBFF', tint: '#F3F4FF', deep: '#23265C' },
  violet: { name: 'Violet and pink', a: '#4B1FA6', b: '#8A2BC2', c: '#BD2478', hi: '#FFD1EC', tint: '#FBF1FF', deep: '#35106F' },
  burgundy: { name: 'Burgundy and cream', a: '#4A1522', b: '#7A2036', c: '#96403A', hi: '#F9DDB1', tint: '#FFF8EE', deep: '#3E101C' },
  neon: { name: 'Charcoal and neon', a: '#10151F', b: '#1C2B3A', c: '#24475A', hi: '#5CF2A5', tint: '#EFFAF5', deep: '#0E1B26' },
  leaf: { name: 'Leaf and sun', a: '#0B4A2F', b: '#13703F', c: '#3F7A1B', hi: '#FFD35C', tint: '#F2FAEE', deep: '#0A3A26' },
  sage: { name: 'Sage and mint', a: '#1F4037', b: '#2F6B57', c: '#4E7434', hi: '#C9F7D6', tint: '#F1FAF3', deep: '#17332B' },
  midnight: { name: 'Midnight and aqua', a: '#050B2E', b: '#0D2B66', c: '#114F8C', hi: '#5FF0E0', tint: '#ECFBFF', deep: '#07153F' },
  sunset: { name: 'Sunset', a: '#6A1B6D', b: '#B3305A', c: '#BF4719', hi: '#FFE08A', tint: '#FFF5EC', deep: '#4A124D' },
  honey: { name: 'Honey', a: '#4A3403', b: '#7A5600', c: '#876000', hi: '#FFCB2E', tint: '#FFFAE8', deep: '#3A2900' },
  rose: { name: 'Rose and plum', a: '#5E1148', b: '#A81D5C', c: '#CB2F55', hi: '#FFC2D4', tint: '#FFF1F5', deep: '#4B0D3A' },
  lime: { name: 'Emerald and lime', a: '#07503F', b: '#0C7349', c: '#357D12', hi: '#D4FF6B', tint: '#F2FCE8', deep: '#083B30' },
  amber: { name: 'Amber glass', a: '#5B2A08', b: '#9A4308', c: '#AE4F05', hi: '#FFE3B8', tint: '#FFF7EC', deep: '#48200A' },
  steel: { name: 'Steel and orange', a: '#1F2933', b: '#3A4A58', c: '#55677A', hi: '#FF9F45', tint: '#F4F6F8', deep: '#1B242D' },
  ribbon: { name: 'Ink and cyan', a: '#1E1466', b: '#3B2FB5', c: '#0F6FB8', hi: '#8DF1FF', tint: '#F0F3FF', deep: '#1B1259' },
  lagoon: { name: 'Lagoon and sand', a: '#004B57', b: '#00707A', c: '#0A7C6C', hi: '#FFE2A6', tint: '#FFF9EE', deep: '#003A44' },
}

export const DESIGNS = {
  pulse: { name: 'Heartbeat monitor', colours: 'ruby' },
  line: { name: 'Filling line', colours: 'comet' },
  clipboard: { name: 'Clipboard', colours: 'navy' },
  calendar: { name: 'Calendar', colours: 'coral' },
  magnifier: { name: 'Magnifying glass', colours: 'teal' },
  blister: { name: 'Blister pack', colours: 'indigo' },
  bubble: { name: 'Speech bubble', colours: 'violet' },
  dossier: { name: 'Document folder', colours: 'burgundy' },
  scan: { name: 'Pack scanner', colours: 'neon' },
  route: { name: 'Delivery road', colours: 'leaf' },
  petri: { name: 'Petri dish', colours: 'sage' },
  molecule: { name: 'Glowing molecule', colours: 'midnight' },
  thermometer: { name: 'Thermometer', colours: 'sunset' },
  hive: { name: 'Carbon rings', colours: 'honey' },
  heart: { name: 'Capsule heart', colours: 'rose' },
  flask: { name: 'Filling flask', colours: 'lime' },
  bottle: { name: 'Medicine bottle', colours: 'amber' },
  press: { name: 'Tablet press', colours: 'steel' },
  helix: { name: 'DNA ribbon', colours: 'ribbon' },
  parcel: { name: 'Shipping label', colours: 'lagoon' },
}

export const SIDES = {
  '': 'Take turns',
  'bottom-right': 'Bottom right corner',
  'bottom-left': 'Bottom left corner',
  right: 'Right side',
  left: 'Left side',
}
const TURNS = Object.keys(SIDES).filter(Boolean)

/** Everything a card needs to be drawn. Unknown names fall back, so a card always shows. */
export function promptLook(item, turn = 0) {
  const design = Object.hasOwn(DESIGNS, item.design) ? item.design : 'pulse'
  const colours = Object.hasOwn(PALETTES, item.colours) ? item.colours : DESIGNS[design].colours
  const side = TURNS.includes(item.side) ? item.side : TURNS[turn % TURNS.length]
  return { design, side, palette: PALETTES[colours] }
}

const names = (list) => Object.fromEntries(Object.entries(list).map(([id, { name }]) => [id, name]))

/** The choices the website editor offers for each field of `popups.prompts`. */
export const PROMPT_CHOICES = {
  design: names(DESIGNS),
  colours: { '': 'The design’s own colours', ...names(PALETTES) },
  side: SIDES,
  firstAfter: { 10: '10 seconds', 20: '20 seconds', 30: '30 seconds', 60: '1 minute', 120: '2 minutes' },
  every: { 15: '15 seconds', 25: '25 seconds', 40: '40 seconds', 60: '1 minute', 120: '2 minutes', 300: '5 minutes' },
  stay: { 10: '10 seconds', 20: '20 seconds', 30: '30 seconds', 60: '1 minute', never: 'Until the visitor closes it' },
  perVisit: { 1: '1 card', 3: '3 cards', 6: '6 cards', 10: '10 cards', 20: '20 cards', all: 'No limit' },
}

const seconds = (value, fallback) => (Number(value) >= 5 ? Number(value) : fallback) * 1000

/** The saved settings as milliseconds and counts. */
export const promptTiming = ({ firstAfter, every, stay, perVisit }) => ({
  firstAfter: seconds(firstAfter, 20),
  every: seconds(every, 40),
  stay: stay === 'never' ? Infinity : seconds(stay, 20),
  perVisit: perVisit === 'all' ? Infinity : Number(perVisit) || 6,
})
