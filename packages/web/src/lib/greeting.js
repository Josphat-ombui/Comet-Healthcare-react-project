// The assistant's welcome: which saying or fact a visitor gets, and the words for the time of day.

const SEEN_KEY = 'comet.facts' // The ones this visitor has had.

/** "Good morning", "Good afternoon" or "Good evening", by the visitor's own clock. */
export function dayGreeting(date = new Date()) {
  const hour = date.getHours()
  if (hour >= 4 && hour < 12) return 'Good morning'
  return hour >= 12 && hour < 17 ? 'Good afternoon' : 'Good evening'
}

function readSeen() {
  try {
    const seen = JSON.parse(localStorage.getItem(SEEN_KEY))
    return Array.isArray(seen) ? seen : []
  } catch {
    return []
  }
}

/** One of the sayings and facts by chance. None comes back before this visitor has had them all. */
export function pickFact(facts) {
  const ready = facts.filter((fact) => fact.quote?.trim())
  const seen = readSeen()
  let left = ready.filter((fact) => !seen.includes(fact.quote))
  const again = !left.length
  if (again) left = ready.filter((fact) => ready.length === 1 || fact.quote !== seen.at(-1))
  const fact = left[Math.floor(Math.random() * left.length)] || null
  try {
    if (fact) localStorage.setItem(SEEN_KEY, JSON.stringify([...(again ? [] : seen), fact.quote]))
  } catch {
    // It could not be remembered, so the same one may come twice.
  }
  return fact
}
