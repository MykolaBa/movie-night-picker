// How long the premiere stays worth mentioning. This says nothing about
// whether the film is still in cinemas: TMDB has no closing dates.
const RECENT_DAYS = 60
const DAY_MS = 24 * 60 * 60 * 1000

export interface Premiere {
  date: string
  isUpcoming: boolean
}

// A country's cinema premiere, if it is recent or still ahead. Dates are
// "YYYY-MM-DD".
export function getPremiere(date: string | undefined, today: string): Premiere | null {
  if (!date) {
    return null
  }

  const daysSince = (Date.parse(today) - Date.parse(date)) / DAY_MS

  return daysSince <= RECENT_DAYS ? { date, isUpcoming: daysSince < 0 } : null
}
