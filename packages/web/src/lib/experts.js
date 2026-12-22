// The people visitors can read about and book. Their public details are
// edited in the website editor (`experts.profiles`); booking hours and the
// addresses of old demo profiles are kept here.

import { experts } from '../content/defaults/experts.js'

const SCHEDULES = {
  'dr-peter-asingo': { days: [1, 2, 3, 4, 5], start: '09:00', end: '16:00' },
  'christopher-musembi': { days: [1, 2, 3, 4], start: '08:30', end: '17:00' },
  'dr-george-wafula': { days: [2, 3, 4, 5], start: '08:00', end: '16:30' },
  'bramwel-wambua': { days: [1, 3, 5], start: '09:00', end: '16:00' },
  'peter-ngossi': { days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00' },
  'julius-mala': { days: [2, 3, 4, 5], start: '08:00', end: '16:30' },
  'josphat-ombui': { days: [1, 3, 5], start: '08:30', end: '16:00' },
  'ben-nyarondia': { days: [1, 2, 4, 5], start: '08:30', end: '16:00' },
}

// Earlier demo records and bookmarks still open the right person.
const LEGACY_SLUGS = {
  'dr-linda-mutua': 'christopher-musembi',
  'dr-grace-odhiambo': 'dr-george-wafula',
  'james-karanja': 'dr-george-wafula',
  'ann-wanjiru': 'bramwel-wambua',
  'samuel-otieno': 'peter-ngossi',
}

/** The edited profile behind a person's address, or null. */
export function findExpertProfile(slug, site) {
  const current = LEGACY_SLUGS[slug] || slug
  return site.experts.profiles.items.find((profile) => profile.slug === current) || null
}

/**
 * Show a person with the details from the website editor. The record id,
 * address and booking hours stay as they are, so bookings keep working.
 */
export function withProfile(provider, site) {
  const profile = provider && findExpertProfile(provider.slug, site)
  return profile ? { ...provider, ...profile, slug: provider.slug } : provider
}

/** People shown on the website, in the order set in the editor. */
export const publicExperts = (site) => site.experts.profiles.items.filter((profile) => profile.visible)

/** The same people as the website groups them: "Our Leadership" and "Our Team". */
export function peopleGroups(site) {
  const people = publicExperts(site)
  return { leaders: people.filter((person) => person.leader), team: people.filter((person) => !person.leader) }
}

/** First-time records for the booking system. */
export const SEED_EXPERTS = experts.profiles.items.map((profile) => ({
  ...profile,
  ...SCHEDULES[profile.slug],
  yearsExperience: Number(profile.yearsExperience),
  rating: Number(profile.rating),
  reviewsCount: Number(profile.reviewsCount),
}))
