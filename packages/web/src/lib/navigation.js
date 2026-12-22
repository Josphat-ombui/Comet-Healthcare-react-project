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
