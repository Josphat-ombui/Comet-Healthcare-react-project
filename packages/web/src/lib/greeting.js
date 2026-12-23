// The assistant's welcome: which part of the website it points to, and the words for the time of day.

const SEEN_KEY = 'comet.tips' // The ones this visitor has had.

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

/** One of the tips by chance. None comes back before this visitor has had them all. */
export function pickTip(tips) {
  const ready = tips.filter((tip) => tip.body?.trim())
  const seen = readSeen()
  let left = ready.filter((tip) => !seen.includes(tip.body))
  const again = !left.length
  if (again) left = ready.filter((tip) => ready.length === 1 || tip.body !== seen.at(-1))
  const tip = left[Math.floor(Math.random() * left.length)] || null
  try {
    if (tip) localStorage.setItem(SEEN_KEY, JSON.stringify([...(again ? [] : seen), tip.body]))
  } catch {
    // It could not be remembered, so the same one may come twice.
  }
  return tip
}
