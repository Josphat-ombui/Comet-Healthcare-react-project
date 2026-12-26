// Addresses of the website's pages. Menu and footer links are content (see
// content/defaults/site.js) and are edited in the website editor.
export const ROUTES = {
  home: '/',
  purpose: '/our-purpose',
  purposeAlias: '/purpose',
  experts: '/people',
  expertsOld: '/experts', // Sends visitors on to `experts`.
  services: '/services',
  products: '/products',
  about: '/about',
  mission: '/mission',
  culture: '/culture',
  science: '/science',
  team: '/team',
  contact: '/contact',
  safety: '/safety',
  book: '/book',
  testimonials: '/testimonials',
  portal: '/portal',
  login: '/login',
}

export function isActivePath(pathname, to) {
  // The Purpose page also answers to its original short address.
  return pathname === to || (to === ROUTES.purpose && pathname === ROUTES.purposeAlias)
}

// The public pages, as search engines should list them: the address, where its
// words are kept in the content, and the page it sits under in the breadcrumb.
export const PUBLIC_PAGES = [
  { path: ROUTES.home, key: 'home' },
  { path: ROUTES.purpose, key: 'purpose' },
  { path: ROUTES.experts, key: 'experts' },
  { path: ROUTES.services, key: 'services' },
  { path: ROUTES.products, key: 'products' },
  { path: ROUTES.about, key: 'about' },
  { path: ROUTES.mission, key: 'mission', parent: ROUTES.about },
  { path: ROUTES.culture, key: 'culture', parent: ROUTES.about },
  { path: ROUTES.science, key: 'science', parent: ROUTES.about },
  { path: ROUTES.team, key: 'team', parent: ROUTES.about },
  { path: ROUTES.testimonials, key: 'testimonials' },
  { path: ROUTES.book, key: 'book' },
  { path: ROUTES.contact, key: 'contact' },
  { path: ROUTES.safety, key: 'safety' },
]

/** The one address search engines should keep for a page, without a trailing slash. */
export function canonicalPath(pathname) {
  const clean = String(pathname || '/').replace(/\/+$/, '') || '/'
  return clean === ROUTES.purposeAlias ? ROUTES.purpose : clean
}
