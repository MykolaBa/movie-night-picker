// Display formatting shared by every page. Each returns null when there is
// nothing to show, so callers can simply leave the value out.

// 7 → "07": counters and reel numbers.
export function pad(value: number) {
  return String(value).padStart(2, '0')
}

// "2010-07-15" → "2010".
export function formatYear(date: string | null | undefined) {
  return date ? date.slice(0, 4) : null
}

// 148 → "2h 28m".
export function formatRuntime(minutes: number | null | undefined) {
  if (!minutes) {
    return null
  }

  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  return hours ? `${hours}h ${rest}m` : `${rest}m`
}

// 8.367 → "8.4"; 0 means "not rated yet".
export function formatRating(vote: number | null | undefined) {
  return vote ? vote.toFixed(1) : null
}

// "2010-07-15" → "15 July 2010".
export function formatDate(date: string | null | undefined) {
  if (!date) {
    return null
  }

  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
