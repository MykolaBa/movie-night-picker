import type { MovieSummary } from '@/entities/movie/model'

export const WATCHLIST_SORT_OPTIONS = [
  { value: 'added', label: 'Order added' },
  { value: 'rating', label: 'Top rated' },
  { value: 'runtime', label: 'Shortest first' },
  { value: 'newest', label: 'Newest' },
] as const

export type WatchlistSort = (typeof WATCHLIST_SORT_OPTIONS)[number]['value']

// A sorted copy of the list. `runtimeOf` gives a film's length when it is
// known; films without one go last when sorting by length.
export function sortWatchlist(
  movies: MovieSummary[],
  sort: WatchlistSort,
  runtimeOf: (id: number) => number | null | undefined,
) {
  const list = [...movies]

  if (sort === 'rating') {
    list.sort((a, b) => b.vote_average - a.vote_average)
  }

  if (sort === 'newest') {
    list.sort((a, b) => b.release_date.localeCompare(a.release_date))
  }

  if (sort === 'runtime') {
    const length = (id: number) => runtimeOf(id) || Infinity

    list.sort((a, b) => length(a.id) - length(b.id))
  }

  return list
}
