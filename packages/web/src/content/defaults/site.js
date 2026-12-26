// Company details, menu and footer shown on every page. Edits made in the website editor are stored
// in the database and win over these values.

export const global = {
  brand: 'Comet Healthcare',
  legalName: 'Comet Healthcare Ltd',
  logo: '',
  email: 'info@comethealthcares.com',
  phone: '+254 725 519 844',
  whatsapp: '+254 725 519 844',
  address: 'Mua-Kitanga Road, off Mombasa Road, Machakos, Kenya',
  poBox: 'P.O. BOX 6293, Nairobi, Kenya 00300',
  hours: 'Mon–Fri 8:00am–5:00pm EAT · Sat 8:30am–3:00pm',
  socials: {
    facebook: 'https://www.facebook.com/comethealthcare',
    x: 'https://www.x.com/comethealthcare',
    linkedin: 'https://www.linkedin.com/comethealthcare',
    instagram: '',
    youtube: '',
    tiktok: '',
  },
}

// What search engines and social networks are told, beyond each page's own
// "Google search result" words.
export const search = {
  // Codes that prove to Google Search Console and Bing Webmaster Tools that the website is yours.
  google: '',
  bing: '',
  // Picture shown when a page is shared on WhatsApp, Facebook, LinkedIn or X. Empty: the logo picture.
  image: '',
  // The website's own address, only when it moves, for example to https://www.comethealthcares.com.
  address: '',
}

// The website's colours: a name from lib/theme.js, or the id of one of the administrator's own profiles
// (content/colours.js).
// cardsFollow: the pop-up cards wear the website's colours too, instead of each card's own.
export const look = { theme: 'red', cardsFollow: true, profiles: [] }

export const menu = {
  topBar: true,
  links: [
    { label: 'Home', to: '/' },
    { label: 'Purpose', to: '/our-purpose' },
    { label: 'Our People', to: '/people' },
    { label: 'Services', to: '/services' },
    { label: 'Products', to: '/products' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ],
  aboutLinks: [
    { label: 'Our Mission', to: '/mission', desc: 'What we work toward' },
    { label: 'Our Culture', to: '/culture', desc: 'How we work together' },
    { label: 'Our Science', to: '/science', desc: 'How we test our medicines' },
    { label: 'Our Team', to: '/team', desc: 'The people behind the plant' },
  ],
  button: { label: 'Book a Consultation', to: '/book' },
  report: { label: 'Report a side effect', to: '/safety' },
  signInLabel: 'Sign in',
  portalLabel: 'My Portal',
  homeCrumb: 'Home',
  aboutCrumb: 'About Us',
}

export const footer = {
  about: 'A Kenyan pharmaceutical manufacturer in Machakos, making affordable medicines and sharing practical expertise since 2006.',
  companyTitle: 'Company',
  companyLinks: [
    { label: 'About Us', to: '/about' },
    { label: 'Our Purpose', to: '/our-purpose' },
    { label: 'Our Mission', to: '/mission' },
    { label: 'Our Culture', to: '/culture' },
    { label: 'Our Science', to: '/science' },
    { label: 'Our Team', to: '/team' },
    { label: 'Contact', to: '/contact' },
  ],
  exploreTitle: 'Explore',
  exploreLinks: [
    { label: 'Our People', to: '/people' },
    { label: 'What We Offer', to: '/services' },
    { label: 'Pharma Products', to: '/products' },
    { label: 'Book a Consultation', to: '/book' },
    { label: 'Client Portal', to: '/portal' },
  ],
  contactTitle: 'Get in touch',
  button: { label: 'Start a conversation', to: '/contact' },
  safetyTitle: 'Side effect or product problem?',
  safetyLink: { label: 'Report it here', to: '/safety' },
  rights: 'All rights reserved.',
  credentials: 'Made with care in Machakos, Kenya · Since 2006',
  art: 'filling',
}
