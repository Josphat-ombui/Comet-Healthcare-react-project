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
  },
}

export const menu = {
  links: [
    { label: 'Home', to: '/' },
    { label: 'Purpose', to: '/our-purpose' },
    { label: 'Experts', to: '/experts' },
    { label: 'Services', to: '/services' },
    { label: 'Products', to: '/products' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ],
  aboutLinks: [
    { label: 'Our Mission', to: '/mission', desc: 'What we work toward' },
    { label: 'Our Culture', to: '/culture', desc: 'How we work together' },
    { label: 'Our Science', to: '/science', desc: 'Quality & GMP rigor' },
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
  about: 'A trusted pharmaceutical manufacturer and scientific partner, delivering affordable, reliable medicines and expert guidance across Kenya and East Africa.',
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
    { label: 'Our Experts', to: '/experts' },
    { label: 'What We Offer', to: '/services' },
    { label: 'Pharma Products', to: '/products' },
    { label: 'Client Testimonials', to: '/testimonials' },
    { label: 'Book a Consultation', to: '/book' },
    { label: 'Client Portal', to: '/portal' },
  ],
  contactTitle: 'Get in touch',
  button: { label: 'Start a conversation', to: '/contact' },
  safetyTitle: 'Side effect or product problem?',
  safetyLink: { label: 'Report it here', to: '/safety' },
  rights: 'All rights reserved.',
  credentials: 'PPB Certified · GMP Compliant',
}
