import type { MovieDetails } from '@/entities/movie/model'
import type { Dictionary } from '@/shared/i18n/en'
import { formatCount, formatRating, formatRuntime, formatTime, formatYear } from '@/shared/lib/format'
import { suitsCompany } from './criteria'
import type { Role } from './roles'
import type { Scenario } from './scenario'

// The time `minutes` from now.
export function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * 60 * 1000)
}

interface Context {
  text: Dictionary
  scenario: Scenario
  now: Date
  // Every film of the bill, for comparing.
  bill: MovieDetails[]
}

// Why this film is on the bill: only things known about it, no praise.
export function getArgument(
  role: Role,
  movie: MovieDetails,
  { text, scenario, now, bill }: Context,
) {
  const { arguments: phrases, suits, leaves, after } = text.evening
  const rating = formatRating(movie.rating) ?? ''
  const end = formatTime(addMinutes(now, movie.runtime ?? 0))
  const ending = after[scenario.after].toLowerCase()

  switch (role) {
    case 'lead': {
      const genreIds = movie.genres.map(genre => genre.id)

      return suitsCompany(genreIds, scenario.who)
        ? phrases.lead(suits[scenario.who], leaves[scenario.after], end)
        : phrases.leadOnly(leaves[scenario.after], end)
    }

    case 'dark':
      return phrases.dark(rating, formatCount(movie.votes))

    case 'classic':
      return phrases.classic(
        now.getFullYear() - Number(formatYear(movie.releaseDate)),
        rating,
      )

    case 'short':
      return phrases.short(
        formatRuntime(movie.runtime) ?? '',
        bill.every(other => (other.runtime ?? 0) >= (movie.runtime ?? 0)),
        end,
      )

    case 'wild':
      return phrases.wild(ending, rating)
  }
}
