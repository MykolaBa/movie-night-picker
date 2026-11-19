import { DEFAULT_FILTERS, SORT_OPTIONS } from '@/entities/movie/model'
import type { DiscoverFilters, Movie, SortKey } from '@/entities/movie/model'

const CURRENT_YEAR = new Date().getFullYear()
const FIRST_YEAR = 1950

export const YEAR_OPTIONS = [
  { value: '', label: 'Any year' },
  ...Array.from({ length: CURRENT_YEAR - FIRST_YEAR + 1 }, (_, index) => {
    const year = String(CURRENT_YEAR - index)

    return { value: year, label: year }
  }),
]

function isSortKey(value: string): value is SortKey {
  return value in SORT_OPTIONS
}

// The address is user input: keep only values the API understands.
export function readFilters(params: URLSearchParams): DiscoverFilters {
  const genre = params.get('genre') ?? ''
  const year = params.get('year') ?? ''
  const sort = params.get('sort') ?? ''

  return {
    genre: /^\d+$/.test(genre) ? genre : DEFAULT_FILTERS.genre,
    year: /^\d{4}$/.test(year) ? year : DEFAULT_FILTERS.year,
    sort: isSortKey(sort) ? sort : DEFAULT_FILTERS.sort,
  }
}

// Applies changes to search parameters. Empty and default values are
// dropped, which keeps shared links short.
export function withParams(
  params: URLSearchParams,
  patch: Record<string, string | undefined>,
) {
  const next = new URLSearchParams(params)

  Object.entries(patch).forEach(([key, value]) => {
    if (value && value !== DEFAULT_FILTERS.sort) {
      next.set(key, value)
    } else {
      next.delete(key)
    }
  })

  return next
}

// TMDB's text search cannot sort or filter by genre, so for search results
// that part is done here, over the pages loaded so far.
export function refineSearchResults(
  movies: Movie[],
  { genre, sort }: DiscoverFilters,
) {
  const result = genre
    ? movies.filter(movie => movie.genre_ids.includes(Number(genre)))
    : [...movies]

  if (sort === 'top_rated') {
    result.sort((a, b) => b.vote_average - a.vote_average)
  }

  if (sort === 'newest') {
    result.sort((a, b) => b.release_date.localeCompare(a.release_date))
  }

  return result
}
