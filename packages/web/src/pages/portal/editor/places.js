// What the website editor calls things, in plain words. Every part of the
// content tree belongs to exactly one place here (checked by tests).

import { COLOURS } from '../../../content/colours.js'
import { DEFAULT_SITE_CONTENT } from '../../../content/index.js'
import { getAt, isObject } from '../../../content/model.js'
import { ENQUIRY_TOPICS } from '../../../../../shared/src/enquiries.js'
import { ROUTES } from '../../../lib/navigation.js'
import { PROMPT_CHOICES } from '../../../lib/prompts.js'

// `path` is where a section's content is stored. `fixed` sections are needed
// for the page to work, so they cannot be hidden. `extra` ones are not a block
// on the page itself and have no position.
const section = (page, id, label, options = {}) => ({ id, label, path: `${page}.${id}`, page, ...options })
const page = (id, label, desc, url, sections) => ({
  id,
  label,
  desc,
  url,
  image: `${id}.hero.image`,
  sections: [
    ...sections.map(([sectionId, sectionLabel, options]) => section(id, sectionId, sectionLabel, options)),
    section(id, 'seo', 'Google search result', { extra: true, help: 'The name and description people see in Google and on the browser tab. Leave a box empty to use the website’s standard text.' }),
  ],
})

const TOP = ['hero', 'Top of the page', { fixed: true }]
const SAFETY = ['safety', 'Report a side effect', { path: 'safety.banner', shared: 'This is the same on the Contact and Products pages, so you only change it once.' }]
const CLOSING = ['finalCta', 'Closing banner', { path: 'home.finalCta', shared: 'This banner is the same on every page that shows it, so you only change it once.' }]

export const PAGES = [
  page('home', 'Home', 'The first page visitors see', ROUTES.home, [
    TOP, ['trust', 'Reasons to trust you'], ['next', 'Where to go next'], ['valueProps', 'What you offer'],
    ['range', 'Medicines you make', { help: 'The medicines themselves are on the Products page.' }], ['impact', 'Your impact'], ['innovations', 'Innovations'],
    ['plant', 'Inside the plant'], ['experts', 'Our leadership', { help: 'Shows the people marked “Our Leadership”. Change them under People.' }],
    ['whyUs', 'Why choose you'], ['insights', 'Insights'], ['finalCta', 'Closing banner', { shared: CLOSING[2].shared }],
  ]),
  page('about', 'About us', 'Your story, milestones and values', ROUTES.about, [
    TOP, ['story', 'Your story'], ['journey', 'Milestones'], ['values', 'Values'], ['plant', 'Photos of the plant'],
    ['credentials', 'Certificates and contact'], CLOSING,
  ]),
  page('services', 'Services', 'What clients can hire you for', ROUTES.services, [
    TOP, ['list', 'Services'], ['brief', 'Send a brief'], ['route', 'How a product is made'], ['how', 'How it works'], CLOSING,
  ]),
  page('products', 'Products', 'Medicines, photos and catalogue requests', ROUTES.products, [
    TOP, ['range', 'Medicines'], SAFETY, ['gallery', 'Photo gallery'], ['services', 'Beyond the products'],
    ['catalogue', 'Catalogue request', { fixed: true }], CLOSING,
  ]),
  page('experts', 'Our people', 'Your people and how they work', ROUTES.experts, [
    TOP, ['story', 'Story'], ['purpose', 'Purpose'], ['how', 'How you work'], ['missionVision', 'Mission and vision'],
    ['services', 'Services'], ['leadership', 'Our leadership', { help: 'Shows the people marked “Our Leadership”. Change them under People.' }], ['directory', 'Our team', { fixed: true, help: 'Shows everyone who is not marked “Our Leadership”. Change them under People.' }], ['cta', 'Closing banner'],
  ]),
  page('team', 'Team', 'The people behind the company', ROUTES.team, [
    TOP, ['leaders', 'Our leadership', { help: 'Shows the people marked “Our Leadership”. Change them under People.' }],
    ['members', 'Our team', { help: 'Shows everyone who is not marked “Our Leadership”. Change them under People.' }], ['leadership', 'How leaders work together'], ['floor', 'Photos of the team at work'], CLOSING,
  ]),
  page('purpose', 'Our purpose', 'What you believe in', ROUTES.purpose, [
    TOP, ['belief', 'What you believe'], ['principles', 'Principles'], ['wellbeing', 'Wellbeing'], ['service', 'How you serve'],
    ['journey', 'Photo story'], ['people', 'People'], ['cta', 'Closing banner'],
  ]),
  page('mission', 'Mission and vision', 'Where you are going', ROUTES.mission, [
    TOP, ['mission', 'Mission'], ['vision', 'Vision'], ['values', 'Values'], ['focus', 'How you deliver'], ['promise', 'Promise'], ['cta', 'Closing banner'],
  ]),
  page('culture', 'Culture', 'What it is like to work here', ROUTES.culture, [
    TOP, ['peopleVision', 'People vision'], ['culture', 'Why culture matters'], ['day', 'A day at work'], ['focus', 'Focus areas'],
    ['values', 'Values'], ['people', 'People'], ['cta', 'Closing banner'],
  ]),
  page('science', 'Science', 'The laboratory and research', ROUTES.science, [
    TOP, ['approach', 'Approach'], ['feature', 'Research highlight'], ['journey', 'Photos from the laboratory'], CLOSING,
  ]),
  page('testimonials', 'Client stories', 'What clients say about you', ROUTES.testimonials, [
    TOP, ['list', 'Client stories', { help: 'Add only words a client really gave you, with their permission.' }],
    ['expect', 'What to expect', { path: 'book.expect', shared: 'This is also shown on every person’s own page.' }], CLOSING,
  ]),
  page('book', 'Book a consultation', 'Topics, booking steps and questions', ROUTES.book, [
    TOP, ['assurances', 'Quick facts'], ['topics', 'Consultation topics'], ['wizard', 'Booking form', { fixed: true, help: 'Booking times come from each person’s calendar.' }],
    ['process', 'How it works'], ['trust', 'Why book with you'], ['faq', 'Questions and answers'], ['cta', 'Closing banner'],
  ]),
  page('contact', 'Contact', 'Message form, places and map', ROUTES.contact, [
    TOP, ['details', 'Contact cards and message form', { fixed: true, help: 'The phone number, email and address are under Contact details.' }],
    SAFETY, ['locations', 'Locations'], ['guide', 'Before you write'], ['visit', 'Visit us'],
  ]),
  page('safety', 'Report a side effect', 'Side effects and product problems', ROUTES.safety, [
    TOP,
    ['contact', 'Phone, email and urgent advice', { fixed: true, help: 'Leave the phone number empty to show your main number. Where reports are delivered is set under Inboxes in the admin portal, not here.' }],
    ['what', 'What to report'], ['form', 'Report form', { fixed: true }], ['next', 'What happens next'],
    ['privacy', 'Privacy notice', { fixed: true, help: 'People must be able to read this before they send health information, so it cannot be hidden.' }],
    ['banner', 'Link from other pages', { extra: true, help: 'This is shown on the Contact and Products pages.' }],
  ]),
]

const single = (id, label, desc, url, options = {}) => ({
  id, label, desc, url, sections: [{ id, label, path: id, page: null, extra: true, ...options }],
})

/** Things that show on many pages. */
export const SHARED = [
  single('global', 'Contact details', 'Phone, email, address, logo and social links', ROUTES.contact, {
    help: 'Change these once and every page follows. A new email here changes what visitors see. Where website messages are delivered is set under Inboxes in the admin portal.',
  }),
  {
    id: 'people',
    label: 'People',
    desc: 'Names, job titles, photos and profiles',
    url: ROUTES.experts,
    sections: [
      { id: 'profiles', label: 'Leadership and team', path: 'experts.profiles', page: null, extra: true, help: 'A new person can be booked Monday to Friday, 9:00 to 16:00, once you publish. Their bookings show in the admin portal. Where messages are delivered is set under Inboxes.' },
      { id: 'profilePage', label: 'Words on every profile', path: 'experts.profilePage', page: null, extra: true },
    ],
  },
  single('look', 'Colours', 'The colours of the whole website', ROUTES.home, {
    help: 'Choose a set, or make your own and change each colour. Visitors see it after you publish, and you can change back at any time. Photos and pop-up cards keep their own colours, and the portal stays blue.',
  }),
  single('menu', 'Menu', 'Links at the top of every page', ROUTES.home),
  single('footer', 'Footer', 'Links and words at the bottom of every page', ROUTES.home),
  {
    id: 'popups',
    label: 'Popups',
    desc: 'Chat assistant, pop-up cards, welcome card, contact button and medicine details',
    url: ROUTES.home,
    sections: [
      { id: 'prompts', label: 'Pop-up cards', path: 'popups.prompts', page: null, extra: true, help: 'These cards come in from the corners and sides, one at a time, on every public page. Choose below whether they come at random or in your order, and use the numbers beside the cards to arrange them. While card 1 comes first, the greeting waits for it. No card comes back before a visitor has met them all. They step aside for forms and never show on the sign-in pages or in the portal. “Call us” uses the phone number under Contact details, and “Ask a question” opens the chat. Open a card to change it and see it in the preview.' },
      { id: 'greeting', label: 'Assistant’s greeting', path: 'popups.greeting', page: null, extra: true, help: 'The chat assistant says hello once in each visit, after about 5 seconds, with one of these tips by chance and buttons for what visitors ask for most. Good morning, afternoon or evening is added by itself.' },
      { id: 'welcome', label: 'Welcome card', path: 'popups.welcome', page: null, extra: true, help: 'Each visitor sees this card once, after about 8 to 16 seconds, but only when the assistant’s greeting or the chat is off. It never shows on the contact, booking and sign-in pages.' },
      { id: 'chat', label: 'Chat assistant', path: 'popups.chat', page: null, extra: true, help: 'The chat in the corner answers from the words on your website. Add your own questions and answers here to teach it more. Messages go to the holder of the department, set under Inboxes in the admin portal.' },
      { id: 'contact', label: 'Contact button', path: 'popups.contact', page: null, extra: true, help: 'The ways to reach you. They are small buttons in the chat, or a button of their own when the chat is off. The phone number, email and WhatsApp number are under Contact details.' },
      { id: 'medicine', label: 'Medicine details', path: 'popups.medicine', page: null, extra: true, help: 'Opens when a visitor chooses a medicine on the Home page. The details themselves are on the Products page.' },
    ],
  },
]

export const PLACES = [...PAGES, ...SHARED]

export const findPlace = (id) => PLACES.find((place) => place.id === id) || null
export const findSection = (place, id) => place?.sections.find((item) => item.id === id) || null

/** The place and section where the content at `path` is edited. */
export function locate(path) {
  let best = null
  for (const place of PLACES) {
    for (const item of place.sections) {
      if (path !== item.path && !path.startsWith(`${item.path}.`)) continue
      // Shared banners belong to the page that stores them.
      const home = item.path === `${place.id}.${item.id}` || !item.page
      if (!best || item.path.length > best.section.path.length || (home && !best.home)) best = { place, section: item, home }
    }
  }
  return best
}

/** Where to show a section in the preview. */
export function previewUrl(place, item, content, fieldPath = '') {
  if (place.id !== 'people') return place.url
  const people = content.experts.profiles.items
  const index = Number(fieldPath.match(/^experts\.profiles\.items\.(\d+)/)?.[1] ?? (item?.id === 'profilePage' ? 0 : -1))
  return people[index]?.slug && people[index].visible ? `${ROUTES.experts}/${people[index].slug}` : place.url
}

// ---------------------------------------------------------------- field names

const FIELD_LABELS = {
  eyebrow: 'Small heading above the title',
  title: 'Title',
  highlight: 'Title, second part',
  lead: 'Introduction',
  sub: 'Introduction',
  body: 'Text',
  desc: 'Description',
  description: 'Description',
  paragraphs: 'Paragraphs',
  badge: 'Label',
  badges: 'Short points',
  note: 'Note',
  noteEyebrow: 'Heading above the note',
  image: 'Photo',
  alt: 'What is in the photo',
  imageAlt: 'What is in the photo',
  secondaryImageAlt: 'What is in the second photo',
  secondaryImage: 'Second photo',
  slides: 'Large photos',
  photos: 'Photos',
  logo: 'Logo',
  link: 'Link',
  links: 'Links',
  primary: 'Main button',
  secondary: 'Second button',
  tertiary: 'Third button',
  button: 'Button',
  action: 'Button',
  featureLink: 'Link on the photo',
  helpLink: 'Link after the help text',
  linkLabel: 'Words on each link',
  cardLink: 'Words on each card’s link',
  buttonLabel: 'Words on the button',
  navLabel: 'Name in the “On this page” menu',
  tabLabel: 'Name on the tab',
  moreLabel: 'Heading above the links',
  partnersLabel: 'Heading above the partners',
  partners: 'Partners',
  items: 'Cards',
  points: 'Points',
  bullets: 'Points',
  commitments: 'Commitments',
  assurances: 'Short points',
  stats: 'Numbers',
  metrics: 'Numbers',
  value: 'Number or word',
  statValue: 'Number',
  statLabel: 'Words under the number',
  detail: 'Small text',
  story: 'Quote',
  quote: 'Quote',
  rating: 'Stars out of 5',
  icon: 'Icon',
  leader: 'Show under “Our Leadership”',
  visible: 'Show this person on the website',
  wholePhoto: 'Show the whole photo without cropping',
  name: 'Name',
  role: 'Job title',
  bio: 'About this person',
  bioMore: 'More about this person',
  specialty: 'Speciality',
  location: 'Location',
  yearsExperience: 'Years of experience',
  reviewsCount: 'Number of consultations',
  email: 'Email',
  phone: 'Phone',
  whatsapp: 'WhatsApp number',
  brand: 'Company name',
  legalName: 'Full legal name',
  poBox: 'Post address',
  hours: 'Opening hours',
  socials: 'Social media',
  facebook: 'Facebook address',
  x: 'X (Twitter) address',
  linkedin: 'LinkedIn address',
  aboutLinks: 'Links under “About”',
  signInLabel: 'Sign in link',
  portalLabel: 'Portal link when signed in',
  homeCrumb: 'Word for the home page above titles',
  aboutCrumb: 'Word for the About page above titles',
  about: 'About the company',
  rights: 'Copyright words',
  credentials: 'Certificates line',
  generic: 'Active ingredient',
  use: 'What it is for',
  pack: 'Pack size',
  more: 'Last card',
  compare: 'Comparison table',
  rows: 'Rows',
  other: 'Others',
  comet: 'You',
  areaLabel: 'Heading of the first column',
  cometLabel: 'Heading of your column',
  otherLabel: 'Heading of the other column',
  year: 'Year',
  faq: 'Questions',
  specialist: 'Who takes these bookings',
  person: 'Person',
  left: 'Left side',
  right: 'Right side',
  members: 'People',
  pillars: 'Pillars',
  types: 'Choices in the booking form',
  blurb: 'Short text',
  emptyNote: 'Text when there are no stories yet',
  kicker: 'Line under the title',
  proof: 'Proof',
  tag: 'Label on each photo',
  labels: 'Words before each detail',
  browseTitle: 'Heading above the small photos',
  talkText: 'Question under the form',
  talkWhatsapp: 'WhatsApp link under the form',
  talkOr: 'Word between the two links',
  talkBook: 'Booking link under the form',
  visitTitle: 'Heading of the address card',
  callTitle: 'Heading of the phone card',
  emailTitle: 'Heading of the email card',
  hoursTitle: 'Heading of the hours card',
  supportTitle: 'Heading of the WhatsApp card',
  supportBody: 'Text on the WhatsApp card',
  whatsappLabel: 'Button on the WhatsApp card',
  formTitle: 'Heading of the message form',
  formLead: 'Text above the message form',
  privacyNote: 'Privacy note on the contact, booking, catalogue and chat forms',
  sendLabel: 'Send button',
  report: 'Link for reporting a side effect',
  safetyTitle: 'Heading above the side effect link',
  safetyLink: 'Link for reporting a side effect',
  urgentTitle: 'Heading of the urgent advice',
  urgentBody: 'Urgent advice',
  boardText: 'Text above the link to the Board',
  boardLink: 'Link to the Board',
  mapLabel: 'Map button',
  bookLabel: 'Booking button',
  backLabel: 'Link back to all people',
  messageLabel: 'Message button',
  availabilityLabel: 'Link to the calendar',
  expectTitle: 'Heading of “What to expect”',
  expectEyebrow: 'Small heading of “What to expect”',
  expectPoints: 'Points of “What to expect”',
  chooseTitle: 'Heading above the people',
  chooseLead: 'Text above the people',
  readTime: 'Reading time',
  imageCaption: 'Words on the photo',
  caption: 'Words on the photo',
  captionEyebrow: 'Small heading on the photo',
}

const BY_PATH = {
  'look.theme': 'Colours of the website',
  'look.profiles': 'Your own colours',
  'popups.prompts.visible': 'Show pop-up cards',
  'popups.prompts.firstAfter': 'First card comes after about',
  'popups.prompts.everyFrom': 'Shortest pause between two cards',
  'popups.prompts.everyTo': 'Longest pause between two cards',
  'popups.prompts.order': 'Order of the cards',
  'popups.prompts.entry': 'How cards, greeting and welcome card come in',
  'popups.prompts.stay': 'A card leaves by itself after',
  'popups.prompts.perVisit': 'Most cards in one visit',
  'popups.prompts.callLabel': 'Words on the phone link',
  'popups.prompts.askLabel': 'Words on the link that opens the chat',
  'popups.prompts.closeLabel': 'Words on the link that stops the cards',
  'home.hero.links': 'Links under the buttons',
  'products.range.items': 'Medicines',
  'products.gallery.items': 'Photos',
  'services.list.items': 'Services',
  'about.journey.items': 'Milestones',
  'testimonials.list.items': 'Stories',
  'experts.profiles.items': 'People',
  'book.topics.items': 'Topics',
  'book.process.items': 'Steps',
  'services.how.items': 'Steps',
  'safety.next.items': 'Steps',
  'safety.privacy.items': 'Questions and answers',
  'contact.locations.items': 'Locations',
  'book.faq.items': 'Questions',
  'footer.about': 'About the company',
  'popups.welcome.visible': 'Show the welcome card',
  'popups.greeting.visible': 'Show the assistant’s greeting',
  'popups.greeting.hello': 'Words of welcome',
  'popups.greeting.tips': 'Tips about the website',
  'popups.greeting.question': 'Question above the buttons',
  'popups.greeting.actions': 'Buttons',
  'popups.greeting.wellReply': 'Chat reply when someone says they are well',
  'popups.greeting.unwellReply': 'Chat reply when someone says they are not well',
  'popups.greeting.openLabel': 'Link that opens the chat',
  'popups.greeting.servicesTitle': 'Heading above the services',
  'popups.greeting.productsTitle': 'Heading above the medicines',
  'popups.greeting.products': 'Medicines to show, by name',
  'popups.greeting.contactTitle': 'Question about contacting your team',
  'popups.chat.visible': 'Show the chat assistant',
  'popups.chat.title': 'Name of the assistant',
  'popups.chat.greeting': 'First words when the greeting is off, and reply to “hello”',
  'popups.chat.suggestions': 'Questions to choose from',
  'popups.chat.placeholder': 'Words in the empty question box',
  'popups.chat.privacy': 'Privacy line under the chat',
  'popups.chat.messageLabel': 'Words on the message button',
  'popups.chat.messageTitle': 'Heading of the message form',
  'popups.chat.messagePrivacy': 'Privacy line in the message form',
  'popups.chat.unsureReply': 'Reply when it does not know',
  'popups.chat.safetyReply': 'Reply about side effects and faulty medicines',
  'popups.chat.adviceReply': 'Reply when asked for health advice',
  'popups.chat.certificatesReply': 'Reply about certificates and licences',
  'popups.chat.safetyReplySw': 'Reply about side effects, in Kiswahili',
  'popups.chat.adviceReplySw': 'Reply when asked for health advice, in Kiswahili',
  'popups.chat.certificatesReplySw': 'Reply about certificates, in Kiswahili',
  'popups.chat.answers': 'Your own questions and answers',
  'popups.contact.visible': 'Show the contact button',
  'popups.medicine.visible': 'Show details when a medicine is chosen',
  'popups.contact.whatsappLabel': 'WhatsApp link',
  'popups.contact.callLabel': 'Phone link',
  'popups.contact.emailLabel': 'Email link',
  'popups.welcome.closeLabel': 'Words on the close button',
}

const CHAT_LABELS = { words: 'Other words people use for this', topic: 'Department for follow-up messages', label: 'Words' }
const GREETING_LABELS = { label: 'Name of the medicine' }
const CHAT_TOPICS = { '': 'None', ...Object.fromEntries(ENQUIRY_TOPICS.map(({ code, label }) => [code, label])) }

const CARD_LABELS = { visible: 'Show this card', design: 'Design', colours: 'Colours', side: 'Where it comes in', help: 'Show the phone and chat links' }

/** The options of a field with a fixed choice, as { value: name }, or null. */
export const fieldChoices = (path) =>
  (/^popups\.chat\.answers\.\d+\.topic$/.test(path) && CHAT_TOPICS) || (/^popups\.prompts\.(?:items\.\d+\.)?\w+$/.test(path) && PROMPT_CHOICES[path.split('.').pop()]) || null

const humanise = (key) => {
  const words = key.replace(/([A-Z])/g, ' $1').toLowerCase()
  return words[0].toUpperCase() + words.slice(1)
}

export function fieldLabel(path) {
  const key = path.split('.').pop()
  if (BY_PATH[path]) return BY_PATH[path]
  const inProfile = path.match(/^look\.profiles\.\d+\.(\w+)$/)?.[1]
  if (inProfile) return COLOURS.find((colour) => colour.key === inProfile)?.name || 'Name'
  const inCard = path.match(/^popups\.prompts\.items\.\d+\.(\w+)$/)?.[1]
  if (CARD_LABELS[inCard]) return CARD_LABELS[inCard]
  const inAnswer = path.match(/^popups\.chat\.(?:answers|suggestions)\.\d+\.(\w+)$/)?.[1]
  if (CHAT_LABELS[inAnswer]) return CHAT_LABELS[inAnswer]
  const inGreeting = path.match(/^popups\.greeting\.products\.\d+\.(\w+)$/)?.[1]
  if (GREETING_LABELS[inGreeting]) return GREETING_LABELS[inGreeting]
  if (/^experts\.profiles\.items\.\d+\.title$/.test(path)) return 'Job title'
  if (/^\d+$/.test(key)) return `Number ${Number(key) + 1}`
  if (path.endsWith('.seo.title')) return 'Page name in Google'
  if (path.endsWith('.seo.description')) return 'Text in Google'
  return FIELD_LABELS[key] || humanise(key)
}

/** The words that best describe an entry, for list cards. */
export function itemTitle(item) {
  if (!isObject(item)) return String(item || '')
  for (const key of ['name', 'title', 'label', 'question', 'feature', 'quote', 'alt', 'caption', 'value']) {
    if (item[key]) return [item.year, item[key]].filter(Boolean).join(' · ')
  }
  return ''
}

export const itemPhoto = (item) => (isObject(item) ? item.image : undefined)

/** A line of text that shows what a section says now. */
export function sectionPreview(content, item) {
  const value = getAt(content, item.path)
  const text = value.title || value.hello || value.legalName || value.about || itemTitle(value.items?.[0]) || value.links?.map((link) => link.label).join(', ') || value.expectTitle || value.visitTitle
  return [text, value.highlight].filter(Boolean).join(' ')
}

export function sectionPhoto(content, item) {
  const value = getAt(content, item.path)
  return value.image || itemPhoto(value.slides?.[0]) || itemPhoto(value.items?.[0]) || itemPhoto(value.members?.[0]) || ''
}

/** "Home, Top of the page, Title" for a path in the content. */
export function describePath(path) {
  const found = locate(path)
  if (!found) return { place: 'Website', section: '', field: fieldLabel(path) }
  const rest = path.slice(found.section.path.length + 1)
  return {
    place: found.place.label,
    section: found.section.label === found.place.label ? '' : found.section.label,
    field: rest ? fieldLabel(path) : '',
  }
}

export const partLabel = (key) => ({ experts: 'Our people' }[key] || findPlace(key)?.label || key)

export const isOriginal = (content, path) => getAt(content, path) === getAt(DEFAULT_SITE_CONTENT, path)
