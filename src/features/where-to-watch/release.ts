import type { ReleaseDates } from '@/entities/movie/model'

// How long after its opening a film is taken to be in cinemas. TMDB has no
// closing dates; most films leave within two months.
const CINEMA_DAYS = 60
const DAY_MS = 24 * 60 * 60 * 1000

export interface ReleaseState {
  // In cinemas now or soon: too early to expect it on services.
  isNew: boolean
  cinema?: { date: string; isUpcoming: boolean }
  // When it comes out to watch at home, if that is still ahead.
  home?: string
}

// What the dates say about a film in one country today. `worldwide` is its
// first release anywhere, for countries TMDB has no dates for. All dates are
// "YYYY-MM-DD".
export function getReleaseState(
  dates: ReleaseDates | undefined,
  worldwide: string,
  today: string,
): ReleaseState {
  const daysSince = (date: string) => (Date.parse(today) - Date.parse(date)) / DAY_MS
  const isRecent = (date: string) => daysSince(date) <= CINEMA_DAYS
  const opening = dates?.cinema
  const home = dates?.home && daysSince(dates.home) < 0 ? dates.home : undefined

  if (opening && isRecent(opening)) {
    return {
      isNew: true,
      cinema: { date: opening, isUpcoming: daysSince(opening) < 0 },
      home,
    }
  }

  return { isNew: !opening && Boolean(worldwide) && isRecent(worldwide), home }
}
