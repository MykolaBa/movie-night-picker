import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  discoverMovies,
  getGenres,
  getNextPage,
  searchMovies,
  shouldRetry,
  SORT_OPTIONS,
} from '../api/tmdb'
import type { DiscoverFilters, Movie, SortKey } from '../api/tmdb'
import { ErrorMessage } from '../components/ErrorMessage'
import { Filters } from '../components/Filters'
import { Hero } from '../components/Hero'
import { MovieGrid } from '../components/MovieGrid'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { EmptyState } from '../components/ui/EmptyState'
import { SearchIcon } from '../components/ui/icons'
import { useInfiniteScroll } from '../hooks/useInfiniteScroll'

const SEARCH_DELAY = 400
const PAGE_SIZE = 20
const STALE_TIME = 5 * 60 * 1000

function isSortKey(value: string): value is SortKey {
  return value in SORT_OPTIONS
}

// URL params are user input: keep only values the API understands.
function readFilters(params: URLSearchParams): DiscoverFilters {
  const genre = params.get('genre') ?? ''
  const year = params.get('year') ?? ''
  const sort = params.get('sort') ?? ''

  return {
    genre: /^\d+$/.test(genre) ? genre : '',
    year: /^\d{4}$/.test(year) ? year : '',
    sort: isSortKey(sort) ? sort : 'popular',
  }
}

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q')?.trim() ?? ''
  const { genre, year, sort } = readFilters(searchParams)
  const isSearching = query !== ''
  const hasFilters = genre !== '' || year !== '' || sort !== 'popular'

  const updateParams = (patch: Record<string, string>) => {
    // Read the live URL, not this render's params: the delayed search
    // update below may run after another filter has already changed it.
    const next = new URLSearchParams(window.location.search)

    Object.entries(patch).forEach(([key, value]) => {
      // Defaults stay out of the URL to keep links short.
      if (value && value !== 'popular') {
        next.set(key, value)
      } else {
        next.delete(key)
      }
    })

    setSearchParams(next, { replace: true })
  }

  // The URL owns the search query; the input is a draft written to it
  // once typing pauses.
  const [input, setInput] = useState(query)
  const [syncedQuery, setSyncedQuery] = useState(query)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  if (query !== syncedQuery) {
    setSyncedQuery(query)

    // The URL changed from outside (back button, logo click): follow it.
    if (query !== input.trim()) {
      setInput(query)
    }
  }

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const handleInput = (value: string) => {
    setInput(value)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(
      () => updateParams({ q: value.trim() }),
      SEARCH_DELAY,
    )
  }

  const { data: genres = [] } = useQuery({
    queryKey: ['genres'],
    queryFn: ({ signal }) => getGenres(signal),
    staleTime: Infinity,
    retry: shouldRetry,
  })

  const {
    data,
    error,
    isPending,
    isPlaceholderData,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: isSearching
      ? ['movies', 'search', query]
      : ['movies', 'discover', genre, year, sort],
    queryFn: ({ pageParam, signal }) =>
      isSearching
        ? searchMovies(query, pageParam, signal)
        : discoverMovies({ genre, year, sort }, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: getNextPage,
    placeholderData: keepPreviousData,
    staleTime: STALE_TIME,
    retry: shouldRetry,
  })

  // TMDB sometimes repeats a movie on neighbouring pages.
  const movies = useMemo(() => {
    const unique = new Map<number, Movie>()

    data?.pages.forEach(page => {
      page.results.forEach(movie => unique.set(movie.id, movie))
    })

    return [...unique.values()]
  }, [data])

  const sentinelRef = useInfiniteScroll(
    fetchNextPage,
    hasNextPage && !isFetchingNextPage && !error,
  )

  const heroMovie = movies.find(movie => movie.backdrop_path)
  const showHero = !isSearching && !hasFilters && !isPlaceholderData && heroMovie
  const Heading = showHero ? 'h2' : 'h1'
  const genreName = genres.find(item => String(item.id) === genre)?.name
  const heading = isSearching
    ? `Results for “${query}”`
    : [SORT_OPTIONS[sort], genreName, year].filter(Boolean).join(' · ')

  return (
    <>
      {showHero && <Hero movie={heroMovie} />}

      <Container className="py-8">
        <label className="relative block">
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-muted" />
          <input
            type="search"
            value={input}
            onChange={event => handleInput(event.target.value)}
            placeholder="Search for a movie…"
            aria-label="Search movies"
            className="h-12 w-full rounded-full bg-surface pl-12 pr-5 ring-1 ring-line placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </label>

        {!isSearching && (
          <div className="mt-5">
            <Filters
              genres={genres}
              filters={{ genre, year, sort }}
              onChange={updateParams}
            />
          </div>
        )}

        <div className="mb-6 mt-8 flex flex-wrap items-center justify-between gap-3">
          <Heading className="font-display text-3xl tracking-wide sm:text-4xl">
            {heading}
          </Heading>

          {!isSearching && hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => updateParams({ genre: '', year: '', sort: '' })}
            >
              Reset filters
            </Button>
          )}
        </div>

        {isPending && <MovieGrid movies={[]} skeletons={PAGE_SIZE} />}

        {!isPending && movies.length > 0 && (
          <MovieGrid
            movies={movies}
            skeletons={isFetchingNextPage ? 6 : 0}
            dimmed={isPlaceholderData}
          />
        )}

        {!isPending && !error && movies.length === 0 && (
          <EmptyState
            title="No movies found"
            text={
              isSearching
                ? 'Try a different title.'
                : 'Try removing some of the filters.'
            }
          />
        )}

        {error && (
          <div className="mt-8">
            <ErrorMessage
              error={error}
              onRetry={() => (movies.length > 0 ? fetchNextPage() : refetch())}
            />
          </div>
        )}

        <div ref={sentinelRef} className="flex justify-center pt-10">
          {hasNextPage && !isFetchingNextPage && !error && (
            <Button variant="secondary" onClick={() => fetchNextPage()}>
              Load more
            </Button>
          )}
        </div>
      </Container>
    </>
  )
}
