import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import {
  discoverMovies,
  getGenres,
  getNextPage,
  searchMovies,
  shouldRetry,
  SORT_OPTIONS,
  THUMB_URL,
} from '@/entities/movie/api'
import type { DiscoverFilters, Movie, SortKey } from '@/entities/movie/api'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useGlidingHighlight } from '@/shared/hooks/useGlidingHighlight'
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { Button } from '@/shared/ui/Button'
import { CloseIcon, SearchIcon, StarIcon } from '@/shared/ui/icons'
import { Dropdown } from '@/shared/ui/Dropdown'

const CURRENT_YEAR = new Date().getFullYear()
const YEAR_OPTIONS = [
  { value: '', label: 'Any year' },
  ...Array.from({ length: CURRENT_YEAR - 1949 }, (_, index) => {
    const year = String(CURRENT_YEAR - index)

    return { value: year, label: year }
  }),
]
function isSortKey(value: string): value is SortKey {
  return value in SORT_OPTIONS
}

// The address is user input: keep only values the API understands.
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
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  // Query and filters live in the address next to ?search=open, so going
  // back from a film restores them. The text box is a draft that is written
  // there once typing pauses.
  const paramsKey = searchParams.toString()
  const filters = useMemo(
    () => readFilters(new URLSearchParams(paramsKey)),
    [paramsKey],
  )
  const urlQuery = searchParams.get('q') ?? ''
  const [input, setInput] = useState(urlQuery)
  const query = useDebounce(input.trim())
  const isSearching = query !== ''
  const { genre, year, sort } = filters
  const listRef = useRef<HTMLUListElement>(null)
  const highlightRef = useRef<HTMLLIElement>(null)
  // The row under the pointer or keyboard focus; null when neither is on
  // the list.
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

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

  // Same gliding highlight as in the filter menus.
  useGlidingHighlight(listRef, highlightRef, hoveredIndex, movies)

  const sentinelRef = useInfiniteScroll(
    fetchNextPage,
    hasNextPage && !isFetchingNextPage && !error,
  )

  const genreNames = useMemo(
    () => new Map(genres.map(item => [item.id, item.name])),
    [genres],
  )

  const updateParams = useCallback(
    (patch: Record<string, string>) => {
      // Read the live address: the delayed query update may land after a
      // filter has already changed it.
      const next = new URLSearchParams(window.location.search)

      Object.entries(patch).forEach(([key, value]) => {
        // Defaults stay out of the address to keep links short.
        if (value && value !== 'popular') {
          next.set(key, value)
        } else {
          next.delete(key)
        }
      })

      // Replace, not push: refining a search should not fill the history.
      // The state keeps the note that this tab opened the panel.
      setSearchParams(next, { replace: true, state: location.state })
    },
    [setSearchParams, location.state],
  )

  useEffect(() => {
    if (query !== urlQuery) {
      updateParams({ q: query })
    }
  }, [query, urlQuery, updateParams])

  const updateFilters = (patch: Partial<DiscoverFilters>) => {
    updateParams(patch)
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
        {/*
          One spacing system for the whole panel: a 24px corner, 12px of
          padding, and 12px corners on everything inside it (24 - 12), with
          8px between neighbours. Concentric corners keep the edges parallel.
          This part sits above the results, so open menus cover them.
        */}
        <div className="relative z-10 space-y-2 border-b border-line p-3">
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
                className="h-12 w-full rounded-xl bg-surface pl-12 pr-4 ring-1 ring-line placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </label>

            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="Close search"
              className="h-12! w-12! rounded-xl!"
            >
              <CloseIcon />
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <Dropdown
              label="Genre"
              value={genre}
              onChange={value => updateFilters({ genre: value })}
              options={[
                { value: '', label: 'All genres' },
                ...genres.map(item => ({
                  value: String(item.id),
                  label: item.name,
                })),
              ]}
            />

            <Dropdown
              label="Release year"
              value={year}
              onChange={value => updateFilters({ year: value })}
              options={YEAR_OPTIONS}
            />

            <Dropdown
              label="Sort by"
              value={sort}
              onChange={value => updateFilters({ sort: value as SortKey })}
              options={Object.entries(SORT_OPTIONS).map(([value, label]) => ({
                value,
                // Search results arrive ordered by relevance.
                label: isSearching && value === 'popular' ? 'Best match' : label,
              }))}
            />
          </div>
        </div>

        <div className="scrollbar-none min-h-0 flex-1 overflow-y-auto p-3">
          {isPending && (
            <ul aria-busy="true">
              {Array.from({ length: 8 }, (_, index) => (
                <li key={index} className="flex animate-pulse items-center gap-4 p-2">
                  <div className="aspect-[2/3] w-12 rounded bg-raised" />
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
            <ul
              ref={listRef}
              onPointerLeave={() => setHoveredIndex(null)}
              onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setHoveredIndex(null)
                }
              }}
              className={`relative transition-opacity ${isPlaceholderData ? 'opacity-50' : ''}`}
            >
              <li
                ref={highlightRef}
                role="none"
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-0 rounded-xl bg-raised transition-[transform,height,opacity] duration-200 ease-out ${
                  hoveredIndex === null ? 'opacity-0' : 'opacity-100'
                }`}
              />

              {movies.map((movie, index) => {
                const details = [
                  movie.release_date.slice(0, 4),
                  ...movie.genre_ids
                    .slice(0, 2)
                    .map(id => genreNames.get(id)),
                ].filter(Boolean)

                return (
                  <li
                    key={movie.id}
                    data-index={index}
                    // Move, not enter: a list scrolling under a resting
                    // mouse must not drag the highlight along.
                    onPointerMove={() => setHoveredIndex(index)}
                  >
                    <Link
                      to={`/movie/${movie.id}`}
                      onFocus={() => setHoveredIndex(index)}
                      className="relative flex items-center gap-4 rounded-xl p-2"
                    >
                      {movie.poster_path ? (
                        <img
                          src={THUMB_URL + movie.poster_path}
                          alt=""
                          loading="lazy"
                          className="aspect-[2/3] w-12 shrink-0 rounded object-cover"
                        />
                      ) : (
                        <div className="aspect-[2/3] w-12 shrink-0 rounded bg-raised" />
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{movie.title}</p>
                        <p className="truncate text-sm text-muted">
                          {details.join(' · ')}
                        </p>
                      </div>

                      {movie.vote_average > 0 && (
                        <span className="flex shrink-0 items-center gap-1 text-sm font-semibold">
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
            <div>
              <ErrorMessage
                error={error}
                onRetry={() => (movies.length > 0 ? fetchNextPage() : refetch())}
              />
            </div>
          )}

          <div ref={sentinelRef} className="flex justify-center pt-2">
            {hasNextPage && !error && (
              <Button
                variant="secondary"
                size="sm"
                className="rounded-xl!"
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
