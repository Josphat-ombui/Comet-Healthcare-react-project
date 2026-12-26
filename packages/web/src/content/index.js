// The complete, original content of the public website: every heading, text,
// button, photo and list. The website editor saves only what differs from this
// tree, so the pages always have something safe to show.

import { NEW_PROFILE } from './colours.js'
import { global, look, menu, footer, search } from './defaults/site.js'
import { home } from './defaults/home.js'
import { products } from './defaults/products.js'
import { about } from './defaults/about.js'
import { purpose } from './defaults/purpose.js'
import { mission } from './defaults/mission.js'
import { culture } from './defaults/culture.js'
import { science } from './defaults/science.js'
import { services } from './defaults/services.js'
import { team } from './defaults/team.js'
import { experts } from './defaults/experts.js'
import { testimonials } from './defaults/testimonials.js'
import { book } from './defaults/book.js'
import { contact } from './defaults/contact.js'
import { safety } from './defaults/safety.js'
import { account } from './defaults/account.js'
import { popups } from './defaults/popups.js'

export const PAGE_KEYS = [
  'home', 'about', 'services', 'products', 'experts', 'team', 'purpose', 'mission',
  'culture', 'science', 'testimonials', 'book', 'contact', 'safety',
]

export const DEFAULT_SITE_CONTENT = {
  global, look, menu, footer, search, popups, account,
  home, products, about, purpose, mission, culture, science, services, team, experts, testimonials, book, contact, safety,
  // Which sections each page hides, and their order when it was changed.
  layout: Object.fromEntries(PAGE_KEYS.map((page) => [page, { hidden: [], order: [] }])),
}

// Lists that start empty need an example of what one entry looks like.
export const EMPTY_LIST_ITEMS = {
  'look.profiles': NEW_PROFILE,
  'testimonials.list.items': { quote: '', name: '', role: '', rating: '5' },
}
