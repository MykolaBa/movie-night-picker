import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  discoverMovies,
  getGenres,
  getNextPage,
  searchMovies,
  shouldRetry,
  SORT_OPTIONS,
  THUMB_URL,
} from '../api/tmdb'
import type { DiscoverFilters, Movie, SortKey } from '../api/tmdb'
import { useDebounce } from '../hooks/useDebounce'
import { useInfiniteScroll } from '../hooks/useInfiniteScroll'
import { ErrorMessage } from './ErrorMessage'
import { Button } from './ui/Button'
import { CloseIcon, SearchIcon, StarIcon } from './ui/icons'
import { Select } from './ui/Select'

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: CURRENT_YEAR - 1949 }, (_, index) =>
  String(CURRENT_YEAR - index),
)
const DEFAULT_FILTERS: DiscoverFilters = { genre: '', year: '', sort: 'popular' }

// TMDB's text search cannot sort or filter by genre, so for search results
// that part is done here, over the pages loaded so far.
function refineSearchResults(movies: Movie[], { genre, sort }: DiscoverFilters) {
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

interface Props {
  onClose: () => void
}

export function SearchPanel({ onClose }: Props) {
  const [input, setInput] = useState('')
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const query = useDebounce(input.trim())
  const isSearching = query !== ''
  const { genre, year, sort } = filters

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    // The page behind the panel must not scroll while it is open.
    const { overflow } = document.body.style

    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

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
      ? ['movies', 'search', query, year]
      : ['movies', 'discover', filters],
    queryFn: ({ pageParam, signal }) =>
      isSearching
        ? searchMovies(query, year, pageParam, signal)
        : discoverMovies(filters, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: getNextPage,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
    retry: shouldRetry,
  })

  const movies = useMemo(() => {
    const unique = new Map<number, Movie>()

    data?.pages.forEach(page => {
      page.results.forEach(movie => unique.set(movie.id, movie))
    })

    const loaded = [...unique.values()]

    return isSearching ? refineSearchResults(loaded, filters) : loaded
  }, [data, isSearching, filters])

  const sentinelRef = useInfiniteScroll(
    fetchNextPage,
    hasNextPage && !isFetchingNextPage && !error,
  )

  const genreNames = useMemo(
    () => new Map(genres.map(item => [item.id, item.name])),
    [genres],
  )

  const updateFilters = (patch: Partial<DiscoverFilters>) => {
    setFilters(current => ({ ...current, ...patch }))
  }

  return (
    <div
      className="fixed inset-0 z-50 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Search movies"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative mx-auto flex max-h-full w-full max-w-2xl animate-pop flex-col overflow-hidden rounded-3xl bg-bg shadow-2xl ring-1 ring-line">
        <div className="space-y-3 border-b border-line p-4">
          <div className="flex items-center gap-2">
            <label className="relative block flex-1">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-muted" />
              <input
                type="search"
                value={input}
                onChange={event => setInput(event.target.value)}
                placeholder="Search for a movie…"
                aria-label="Movie title"
                autoFocus
                className="h-12 w-full rounded-full bg-surface pl-12 pr-5 ring-1 ring-line placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </label>

            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="Close search"
            >
              <CloseIcon />
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <Select
              value={genre}
              onChange={event => updateFilters({ genre: event.target.value })}
              aria-label="Genre"
            >
              <option value="">All genres</option>
              {genres.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </Select>

            <Select
              value={year}
              onChange={event => updateFilters({ year: event.target.value })}
              aria-label="Release year"
            >
              <option value="">Any year</option>
              {YEARS.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>

            <Select
              value={sort}
              onChange={event =>
                updateFilters({ sort: event.target.value as SortKey })
              }
              aria-label="Sort by"
            >
              {Object.entries(SORT_OPTIONS).map(([value, label]) => (
                <option key={value} value={value}>
                  {/* Search results arrive ordered by relevance. */}
                  {isSearching && value === 'popular' ? 'Best match' : label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {isPending && (
            <ul aria-busy="true">
              {Array.from({ length: 8 }, (_, index) => (
                <li key={index} className="flex animate-pulse items-center gap-4 p-2">
                  <div className="aspect-[2/3] w-12 rounded-lg bg-raised" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/2 rounded bg-raised" />
                    <div className="h-3 w-1/3 rounded bg-raised" />
                  </div>
                </li>
              ))}
            </ul>
          )}

          {!isPending && !error && movies.length === 0 && (
            <p className="px-4 py-12 text-center text-muted">
              No movies found. Try a different title or fewer filters.
            </p>
          )}

          {movies.length > 0 && (
            <ul className={`transition-opacity ${isPlaceholderData ? 'opacity-50' : ''}`}>
              {movies.map(movie => {
                const details = [
                  movie.release_date.slice(0, 4),
                  ...movie.genre_ids
                    .slice(0, 2)
                    .map(id => genreNames.get(id)),
                ].filter(Boolean)

                return (
                  <li key={movie.id}>
                    <Link
                      to={`/movie/${movie.id}`}
                      onClick={onClose}
                      className="flex items-center gap-4 rounded-2xl p-2 transition hover:bg-raised"
                    >
                      {movie.poster_path ? (
                        <img
                          src={THUMB_URL + movie.poster_path}
                          alt=""
                          loading="lazy"
                          className="aspect-[2/3] w-12 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="aspect-[2/3] w-12 shrink-0 rounded-lg bg-raised" />
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{movie.title}</p>
                        <p className="truncate text-sm text-muted">
                          {details.join(' · ')}
                        </p>
                      </div>

                      {movie.vote_average > 0 && (
                        <span className="flex shrink-0 items-center gap-1 pr-2 text-sm font-semibold">
                          <StarIcon className="text-accent" />
                          {movie.vote_average.toFixed(1)}
                        </span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}

          {error && (
            <div className="p-2">
              <ErrorMessage
                error={error}
                onRetry={() => (movies.length > 0 ? fetchNextPage() : refetch())}
              />
            </div>
          )}

          <div ref={sentinelRef} className="flex justify-center p-2">
            {hasNextPage && !error && (
              <Button
                variant="secondary"
                size="sm"
                disabled={isFetchingNextPage}
                onClick={() => fetchNextPage()}
              >
                {isFetchingNextPage ? 'Loading…' : 'Load more'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
