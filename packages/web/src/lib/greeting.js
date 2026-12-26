// The assistant's welcome: which part of the website it points to, and the words for the time of day.

const SEEN_KEY = 'comet.tips' // The ones this visitor has had.

/** The words for the time of day, by the visitor's own clock. */
export function dayGreeting(words, date = new Date()) {
  const hour = date.getHours()
  if (hour >= 4 && hour < 12) return words.morning
  return hour >= 12 && hour < 17 ? words.afternoon : words.evening
}

/** "Good morning! Welcome to …", or only the welcome when there are no words for the time of day. */
export function helloLine(content) {
  const time = dayGreeting(content).trim()
  return time ? `${time}! ${content.hello}` : content.hello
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
