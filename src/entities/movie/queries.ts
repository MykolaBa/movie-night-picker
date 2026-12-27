import {
  infiniteQueryOptions,
  keepPreviousData,
  queryOptions,
  useInfiniteQuery,
  useQueries,
} from '@tanstack/react-query'
import { useMemo } from 'react'
import { getLanguage } from '@/shared/i18n'
import {
  discoverMovies,
  getGenres,
  getMovie,
  getMovieVideos,
  getNextPage,
  getPremieres,
  getSuggestions,
  getWatchOptions,
  getWatchRegions,
  getWatchServices,
  searchMovies,
} from './api'
import type { DiscoverFilters, Movie, MovieDetails, SuggestionCriteria } from './model'

// Every movie query in one place: its key, how it is fetched and how long
// it stays fresh. Components pass these to useQuery / useInfiniteQuery, so
// a key is never typed twice. The language is part of every key, so switching
// it loads the texts anew; the calling component must render again on the
// switch (useText or useLanguage does that). Retries and the default freshness are set
// once, on the QueryClient.
export const movieQueries = {
  discover: (filters: DiscoverFilters) =>
    infiniteQueryOptions({
      queryKey: ['movies', getLanguage(), 'discover', filters],
      queryFn: ({ pageParam, signal }) =>
        discoverMovies(filters, pageParam, signal),
      initialPageParam: 1,
      getNextPageParam: getNextPage,
    }),

  search: (query: string, year: string) =>
    infiniteQueryOptions({
      queryKey: ['movies', getLanguage(), 'search', query, year],
      queryFn: ({ pageParam, signal }) =>
        searchMovies(query, year, pageParam, signal),
      initialPageParam: 1,
      getNextPageParam: getNextPage,
    }),

  // Only numbers, so not in any language.
  suggestions: (criteria: SuggestionCriteria) =>
    queryOptions({
      queryKey: ['suggestions', criteria],
      queryFn: ({ signal }) => getSuggestions(criteria, signal),
      staleTime: Infinity,
    }),

  detail: (id: string | number) =>
    queryOptions({
      queryKey: ['movie', getLanguage(), String(id)],
      queryFn: ({ signal }) => getMovie(String(id), signal),
    }),

  videos: (id: number) =>
    queryOptions({
      queryKey: ['videos', getLanguage(), id],
      queryFn: ({ signal }) => getMovieVideos(id, signal),
      // A film's trailers do not change during a visit.
      staleTime: Infinity,
    }),

  // Every country at once, so changing the country needs no request. Not in
  // any language: names of services are the same everywhere.
  watchOptions: (id: number) =>
    queryOptions({
      queryKey: ['watch-options', id],
      queryFn: ({ signal }) => getWatchOptions(id, signal),
    }),

  premieres: (id: number) =>
    queryOptions({
      queryKey: ['premieres', id],
      queryFn: ({ signal }) => getPremieres(id, signal),
    }),

  watchRegions: () =>
    queryOptions({
      queryKey: ['watch-regions'],
      queryFn: ({ signal }) => getWatchRegions(signal),
      staleTime: Infinity,
    }),

  // Every service TMDB knows in the country.
  watchServices: (region: string) =>
    queryOptions({
      queryKey: ['watch-services', region],
      queryFn: ({ signal }) => getWatchServices(region, signal),
      staleTime: Infinity,
    }),

  genres: () =>
    queryOptions({
      queryKey: ['genres', getLanguage()],
      queryFn: ({ signal }) => getGenres(signal),
      staleTime: Infinity,
    }),
}

type DiscoverOptions = ReturnType<typeof movieQueries.discover>
type FeedOptions = DiscoverOptions | ReturnType<typeof movieQueries.search>

// An endless list of films for one of the infinite queries above, with the
// duplicates TMDB sometimes repeats on neighbouring pages removed. With
// keepPrevious the old results stay on screen while new ones load.
export function useMovieFeed(options: FeedOptions, keepPrevious = false) {
  const query = useInfiniteQuery({
    // Both feeds load the same pages of films and differ only in their
    // key, so one shape serves both.
    ...(options as DiscoverOptions),
    placeholderData: keepPrevious ? keepPreviousData : undefined,
  })

  const movies = useMemo(() => {
    const unique = new Map<number, Movie>()

    query.data?.pages.forEach(page => {
      page.results.forEach(movie => unique.set(movie.id, movie))
    })

    return [...unique.values()]
  }, [query.data])

  return { ...query, movies }
}

// Full details for several films at once. Shares cache entries with the
// movie page, so films already opened cost nothing.
export function useMovieDetails(ids: number[]) {
  return useQueries({
    queries: ids.map(id => movieQueries.detail(id)),
    combine: results => {
      const byId = new Map<number, MovieDetails>()

      results.forEach(result => {
        if (result.data) {
          byId.set(result.data.id, result.data)
        }
      })

      return {
        byId,
        isComplete: results.every(result => !result.isPending),
        error: results.find(result => result.error)?.error ?? null,
        refetch: () => results.forEach(result => result.error && result.refetch()),
      }
    },
  })
}

// Where each of several films can be watched, in the order of the ids. Shares
// cache entries with the lines under the films.
export function useWatchOptions(ids: number[], enabled: boolean) {
  return useQueries({
    queries: ids.map(id => ({ ...movieQueries.watchOptions(id), enabled })),
    combine: results => ({
      options: results.map(result => result.data),
      isPending: results.some(result => result.isPending),
      hasError: results.some(result => result.isError && !result.data),
      refetch: () => results.forEach(result => result.isError && result.refetch()),
    }),
  })
}
