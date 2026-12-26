// What the website editor calls things, in plain words. Every part of the
// content tree belongs to exactly one place here (checked by tests).

import { COLOURS } from '../../../content/colours.js'
import { DEFAULT_SITE_CONTENT } from '../../../content/index.js'
import { getAt, isObject } from '../../../content/model.js'
import { DARK_TONES, ITEM_DRAWINGS, LIGHT_TONES, SECTION_DRAWINGS } from '../../../lib/drawings.js'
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
    ['catalogue', 'Catalogue request', { help: 'Requests go to the holder of the catalogue inbox. If you hide this, also change the buttons that lead to it.' }], CLOSING,
  ]),
  page('experts', 'Our people', 'Your people and how they work', ROUTES.experts, [
    TOP, ['story', 'Story'], ['purpose', 'Purpose'], ['how', 'How you work'], ['missionVision', 'Mission and vision'],
    ['services', 'Services'], ['leadership', 'Our leadership', { help: 'Shows the people marked “Our Leadership”. Change them under People.' }], ['directory', 'Our team', { help: 'Shows everyone who is not marked “Our Leadership”. Change them under People.' }], ['cta', 'Closing banner'],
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
    TOP, ['assurances', 'Quick facts'], ['topics', 'Consultation topics'], ['wizard', 'Booking form', { fixed: true, help: 'The days and hours of each person are under People. The words of later steps show in the preview while you change them.' }],
    ['process', 'How it works'], ['trust', 'Why book with you'], ['faq', 'Questions and answers'], ['cta', 'Closing banner'],
  ]),
  page('contact', 'Contact', 'Message form, places and map', ROUTES.contact, [
    TOP, ['details', 'Contact cards and message form', { fixed: true, help: 'The phone number, email and address are under Contact details. The words after sending show in the preview while you change them.' }],
    SAFETY, ['locations', 'Locations'], ['guide', 'Before you write'], ['visit', 'Visit us'],
  ]),
  page('safety', 'Report a side effect', 'Side effects and product problems', ROUTES.safety, [
    TOP,
    ['contact', 'Phone, email and urgent advice', { fixed: true, help: 'Leave the phone number empty to show your main number. Where reports are delivered is set under Inboxes in the admin portal, not here.' }],
    ['what', 'What to report'], ['form', 'Report form', { fixed: true, help: 'You can change every question. The answers to choose from, the notice about health information and the permission sentences stay as they are, because reports are sorted, timed and allowed by them.' }], ['next', 'What happens next'],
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
      { id: 'profiles', label: 'Leadership and team', path: 'experts.profiles', page: null, extra: true, help: 'A new person can be booked Monday to Friday, 9:00 to 16:00, unless you choose other hours. Their bookings show in the admin portal. Where messages are delivered is set under Inboxes.' },
      { id: 'profilePage', label: 'Words on every profile', path: 'experts.profilePage', page: null, extra: true },
    ],
  },
  single('search', 'Search engines', 'Google and Bing codes, share picture and website address', ROUTES.home, {
    help: 'Each page’s name and text in Google are under that page, in “Google search result”. Here: paste the code that Google Search Console or Bing Webmaster Tools gives you when you add the website (choose the “HTML tag” way), publish, then press Verify there. The picture is what people see when a page is shared on WhatsApp, Facebook, LinkedIn or X. Change the website address only after a new domain works, or search engines lose the pages.',
  }),
  single('look', 'Colours', 'The colours of the whole website', ROUTES.home, {
    help: 'Choose a set, or make your own and change each colour. Visitors see it after you publish, and you can change back at any time. This dashboard, the chat, the welcome card and the contact button follow too, and so do the pop-up cards unless you switch that off below. Photos keep their own colours.',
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
      { id: 'replies', label: 'Everyday chat replies', path: 'popups.replies', page: null, extra: true, help: 'What the assistant says to common questions. Words in curly brackets, such as {phone}, are filled in from Contact details, so keep them as they are. Replies about danger to life are fixed.' },
      { id: 'replyLinks', label: 'Buttons under chat replies', path: 'popups.replyLinks', page: null, extra: true, help: 'A button without words is left out, except the one that opens the report form.' },
      { id: 'contact', label: 'Contact button', path: 'popups.contact', page: null, extra: true, help: 'The ways to reach you. They are small buttons in the chat, or a button of their own when the chat is off. The phone number, email and WhatsApp number are under Contact details.' },
      { id: 'medicine', label: 'Medicine details', path: 'popups.medicine', page: null, extra: true, help: 'Opens when a visitor chooses a medicine on the Home page. The details themselves are on the Products page.' },
    ],
  },
  {
    id: 'account',
    label: 'Sign-in pages',
    desc: 'Sign in, create an account and new password',
    url: '/login',
    sections: [
      { id: 'login', label: 'Sign in', path: 'account.login', page: null, extra: true, url: '/login' },
      { id: 'register', label: 'Create an account', path: 'account.register', page: null, extra: true, url: '/register' },
      { id: 'forgot', label: 'Forgot password', path: 'account.forgot', page: null, extra: true, url: '/forgot-password' },
      { id: 'reset', label: 'New password', path: 'account.reset', page: null, extra: true, url: '/reset-password', help: 'The line with the rules for a safe password is fixed, because the system checks it.' },
      { id: 'look', label: 'Drawings beside the forms', path: 'account.look', page: null, extra: true, url: '/login' },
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
  if (place.id !== 'people') return item?.url || place.url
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
  instagram: 'Instagram address',
  youtube: 'YouTube address',
  tiktok: 'TikTok address',
  art: 'Drawing',
  art2: 'Second drawing',
  tone: 'Background',
  bookingDays: 'Days for bookings',
  bookingFrom: 'Bookings from',
  bookingUntil: 'Bookings until',
  topBar: 'Show the bar above the menu',
  forgotLabel: 'Link for a forgotten password',
  otherText: 'Question under the form',
  allServicesLabel: 'Button for all services',
  morning: 'Greeting before noon',
  afternoon: 'Greeting after noon',
  evening: 'Greeting in the evening',
  aboutTitle: 'Word before the name, above the text',
  confirmLabel: 'Button that sends the booking',
  signedIn: 'Note for people who are signed in',
  permissionTitle: 'Heading above the permission',
  chooseWord: 'Word in an empty list of answers',
  hint: 'Small help text',
  placeholder: 'Example inside the box',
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
  'search.google': 'Google Search Console code',
  'search.bing': 'Bing Webmaster Tools code',
  'search.image': 'Picture when a page is shared',
  'search.address': 'Website address, only after a move',
  'products.gallery.hint': 'Help under the small photos',
  'contact.details.fields': 'Questions on the form',
  'contact.details.topics': 'Topics to choose from',
  'contact.details.done': 'After the message is sent',
  'products.catalogue.fields': 'Questions on the form',
  'products.catalogue.done': 'After the request is sent',
  'experts.directory.search': 'Search and filters',
  'experts.profilePage.facts': 'Facts beside the photo',
  'experts.profilePage.facts.years': 'Word after the years of experience',
  'experts.profilePage.facts.consultations': 'Word after the number of consultations',
  'experts.profilePage.facts.noHours': 'Words when there are no booking hours',
  'book.wizard.steps': 'Names of the steps',
  'book.wizard.steps.who': 'First step',
  'book.wizard.steps.time': 'Second step',
  'book.wizard.steps.details': 'Third step',
  'book.wizard.search': 'Search box',
  'book.wizard.times': 'Step 2: date and time',
  'book.wizard.fields': 'Step 3: questions on the form',
  'book.wizard.done': 'After booking',
  'book.wizard.backLabel': 'Button back to the times',
  'safety.form.about': 'First question',
  'safety.form.product': 'Part about the product',
  'safety.form.event': 'Part about what happened',
  'safety.form.use': 'Part about how it was used',
  'safety.form.affected': 'Part about the person affected',
  'safety.form.problem': 'Part about a product problem',
  'safety.form.reporter': 'Part about the person who reports',
  'safety.form.done': 'After the report is sent',
  'safety.form.closed': 'When the online form is closed',
  'popups.chat.form': 'Words of the message form',
  'account.login.sendLabel': 'Sign in button',
  'account.login.otherLabel': 'Link after that question',
  'account.register.otherLabel': 'Link after that question',
  'account.login.forgotLabel': 'Link for a forgotten password',
  'account.register.sendLabel': 'Create account button',
  'account.reset.signInLabel': 'Button to sign in',
  'account.forgot.backLabel': 'Link back to sign in',
  'account.forgot.done': 'Message after sending',
  'account.reset.done': 'Message after saving',
  'look.theme': 'Colours of the website',
  'look.profiles': 'Your own colours',
  'look.cardsFollow': 'Pop-up cards wear these colours too',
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
  (/\.art2?$/.test(path) && (/\.items\.\d+\.art$/.test(path) ? ITEM_DRAWINGS : SECTION_DRAWINGS))
  || (path.endsWith('.tone') && (Object.hasOwn(LIGHT_TONES, originalAt(path)) ? LIGHT_TONES : DARK_TONES))
  || (/^popups\.chat\.answers\.\d+\.topic$/.test(path) && CHAT_TOPICS) || (/^popups\.prompts\.(?:items\.\d+\.)?\w+$/.test(path) && PROMPT_CHOICES[path.split('.').pop()]) || null

// Words that only show now and then, in groups: what each one is.
const PART_LABELS = {
  done: {
    title: 'Heading', body: 'Text', emailed: 'Words before their email address', reference: 'Words before the reference number', again: 'Button to start again',
    team: 'Your team, when no person is named', keep: 'Advice under it', with: 'Word before the person', date: 'Word before the date', time: 'Word before the time', type: 'Word before the type', portal: 'Button to the portal',
  },
  search: {
    label: 'Name of the search box', placeholder: 'Example inside the search box', specialty: 'Name of the first filter', allSpecialties: 'First filter, when nothing is chosen',
    location: 'Name of the second filter', allLocations: 'Second filter, when nothing is chosen', one: 'After the number, for one person', many: 'After the number, for more people',
    clear: 'Button that clears the filters', none: 'When nobody matches', offline: 'When the booking times cannot be loaded',
  },
  times: {
    change: 'Link to choose someone else', pick: 'Heading above the dates', zone: 'Note under the dates', slot: 'After the number, for one time', slots: 'After the number, for more times',
    heading: 'Words before the chosen date', available: 'Word after the number of times', none: 'When no time is left', back: 'Back button', next: 'Button to the next step',
  },
  form: {
    send: 'Send button', sent: 'Reply after sending, before the name', team: 'Your team, when no person is named', reference: 'Reply before the reference number',
    replyTo: 'Reply before their email address', copy: 'Reply about the confirmation email',
  },
  replies: {
    robot: 'When asked if it is a person', unhappy: 'To an unhappy client', offTopic: 'When it is not about your company', thanks: 'To “thank you”', goodbye: 'To “goodbye”',
    helloSw: 'To a greeting in Kiswahili', thanksSw: 'To “asante”', hours: 'About opening hours', message: 'When someone wants to leave a message', someone: 'When someone wants a person',
    place: 'About your address', number: 'About your phone number', mail: 'About your email address', notMade: 'When you do not make a medicine', medicines: 'About the medicines you make',
    services: 'About your services', leaders: 'About your leadership',
  },
  replyLinks: {
    medicines: 'To the Products page', catalogue: 'To the catalogue request', services: 'To the Services page', allServices: 'To all services', book: 'To the booking page', about: 'To the About page',
    culture: 'To the Culture page', mission: 'To the Mission page', science: 'To the Science page', route: 'To how a product is made', contact: 'To the Contact page', profile: 'To a person’s profile',
    message: 'To write to a person', team: 'To the Team page', call: 'Phone button', mail: 'Email button', report: 'To the report form', sideEffect: 'To the report form, for someone unwell', safety: 'To the safety page',
  },
}
const FACT_LABELS = { location: 'Word for the location', stars: 'Word for the stars', call: 'Word for the phone', experience: 'Word for the experience', availability: 'Word for the booking hours' }
const TOPIC_NAMES = Object.fromEntries(ENQUIRY_TOPICS.map(({ code, label }) => [code, label]))

/** A question on a form: { label } with an example or a hint, but no link. */
export const isQuestion = (value) => isObject(value) && typeof value.label === 'string' && Object.keys(value).every((key) => ['label', 'placeholder', 'hint'].includes(key))

/** The original object that holds `path`, also inside a list. */
const originalAt = (path) => path.split('.').reduce((node, key) => (Array.isArray(node) && /^\d+$/.test(key) ? node[0] : node?.[key]), DEFAULT_SITE_CONTENT)
const parentOf = (path) => path.slice(0, path.lastIndexOf('.'))

const humanise = (key) => {
  const words = key.replace(/([A-Z])/g, ' $1').toLowerCase()
  return words[0].toUpperCase() + words.slice(1)
}

export function fieldLabel(path) {
  const key = path.split('.').pop()
  if (BY_PATH[path]) return BY_PATH[path]
  const parts = path.split('.')
  if (path.startsWith('contact.details.topics.')) return `Topic: ${TOPIC_NAMES[key]}`
  if (path.startsWith('experts.profilePage.facts.')) return FACT_LABELS[key]
  // `Your name` for a question, and what each of its words is for.
  const question = originalAt(path)
  if (isQuestion(question)) return `Question “${question.label}”`
  if (parts.length > 2 && isQuestion(originalAt(parentOf(path)))) return { label: 'Question', placeholder: 'Example inside the box', hint: 'Small help text' }[key]
  const inPart = PART_LABELS[parts.at(-2)]?.[key]
  if (inPart && !path.startsWith('popups.prompts.')) return inPart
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

// ------------------------------------------------------- what is not offered

// Kept for older content, but no longer on the pages.
const GONE = new Set(['purpose.hero.eyebrow', 'mission.hero.eyebrow', 'culture.hero.eyebrow', 'book.hero.eyebrow'])

/** True for parts of the content that nobody needs to see in the editor. */
export const isHiddenField = (path) => {
  const key = path.split('.').pop()
  // Only the pop-ups and the contact button still show icons.
  return key === 'slug' || GONE.has(path) || (key === 'icon' && !path.startsWith('popups.'))
}

// Words that visitors only see now and then. They stay folded until someone needs them.
const FOLDED = /^(?:contact\.details\.(?:fields|topics|done)|products\.catalogue\.(?:fields|done)|experts\.directory\.search|experts\.profilePage\.facts|book\.wizard\.(?:steps|search|times|fields|done)|safety\.form\.(?:product|event|use|affected|problem|reporter|done|closed)|popups\.chat\.form)$/
export const isFolded = (path) => FOLDED.test(path)

/** How a section looks, shown under its words. */
export const isLookField = (path) => /\.(?:art2?|tone)$/.test(path)
