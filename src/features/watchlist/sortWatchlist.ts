import type { MovieSummary } from '@/entities/movie/model'

// Their names are in the dictionaries (watchlist.sort).
export const WATCHLIST_SORTS = ['added', 'rating', 'runtime', 'newest'] as const

export type WatchlistSort = (typeof WATCHLIST_SORTS)[number]

// A sorted copy of the list. `runtimeOf` gives a film's length when it is
// known; films without one go last when sorting by length.
export function sortWatchlist(
  movies: MovieSummary[],
  sort: WatchlistSort,
  runtimeOf: (id: number) => number | null | undefined,
) {
  const list = [...movies]

  if (sort === 'rating') {
    list.sort((a, b) => b.rating - a.rating)
  }

  if (sort === 'newest') {
    list.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
  }

  if (sort === 'runtime') {
    const length = (id: number) => runtimeOf(id) || Infinity

    list.sort((a, b) => length(a.id) - length(b.id))
  }

  return list
}
