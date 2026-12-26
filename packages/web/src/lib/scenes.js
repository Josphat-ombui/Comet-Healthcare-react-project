// The illustration that goes with a page, for cards that link there. Cards can be changed in the
// website editor, so the drawing follows the link and not the place of the card.
const BY_PAGE = [
  ['/book', 'calendar'], ['/services', 'laboratory'], ['/science', 'laboratory'], ['/products', 'medicines'],
  ['/people', 'talk'], ['/experts', 'talk'], ['/team', 'talk'], ['/testimonials', 'talk'],
  ['/contact', 'letter'], ['/safety', 'report'], ['/our-purpose', 'care'], ['/culture', 'care'],
]

export const sceneFor = (to = '') => BY_PAGE.find(([page]) => to.startsWith(page))?.[1] || 'comet'
