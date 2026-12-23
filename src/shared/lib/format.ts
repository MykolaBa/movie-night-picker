import { getLanguage, getText, LOCALES } from '@/shared/i18n'
import type { Language } from '@/shared/i18n'

// Display formatting shared by every page, in the site's language unless told
// otherwise. Each returns null when there is nothing to show, so callers can
// simply leave the value out.

// 7 → "07": counters and reel numbers.
export function pad(value: number) {
  return String(value).padStart(2, '0')
}

// "2010-07-15" → "2010".
export function formatYear(date: string | null | undefined) {
  return date ? date.slice(0, 4) : null
}

// 148 → "2h 28m", «2 год 28 хв».
export function formatRuntime(
  minutes: number | null | undefined,
  language: Language = getLanguage(),
) {
  if (!minutes) {
    return null
  }

  return getText(language).units.runtime(Math.floor(minutes / 60), minutes % 60)
}

// 125 → "2h 05m": always as long, for a value that changes under the finger.
export function formatDial(minutes: number, language: Language = getLanguage()) {
  return getText(language).units.dial(Math.floor(minutes / 60), pad(minutes % 60))
}

// 8.367 → "8.4", «8,4»; 0 means "not rated yet".
export function formatRating(
  vote: number | null | undefined,
  language: Language = getLanguage(),
) {
  return vote
    ? vote.toLocaleString(LOCALES[language], {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })
    : null
}

// The time on the clock: "21:40".
export function formatTime(date: Date, language: Language = getLanguage()) {
  return date.toLocaleTimeString(LOCALES[language], { hour: '2-digit', minute: '2-digit' })
}

// 5487 → "5,487", «5 487».
export function formatCount(count: number, language: Language = getLanguage()) {
  return count.toLocaleString(LOCALES[language])
}

// "2026-11-19" → "19 November", «19 листопада»; with the year when it is not
// this one.
export function formatDay(date: string, language: Language = getLanguage()) {
  return new Date(date).toLocaleDateString(LOCALES[language], {
    day: 'numeric',
    month: 'long',
    year: date.startsWith(String(new Date().getFullYear())) ? undefined : 'numeric',
    // A bare date is midnight UTC: west of it, the day before.
    timeZone: 'UTC',
  })
}

// "2010-07-15" → "15 July 2010", «15 липня 2010 р.».
export function formatDate(
  date: string | null | undefined,
  language: Language = getLanguage(),
) {
  if (!date) {
    return null
  }

  return new Date(date).toLocaleDateString(LOCALES[language], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
