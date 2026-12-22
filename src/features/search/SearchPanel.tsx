import { useQuery } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { SORT_KEYS } from '@/entities/movie/model'
import type { DiscoverFilters, SortKey } from '@/entities/movie/model'
import { movieQueries, useMovieFeed } from '@/entities/movie/queries'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll'
import { useModal } from '@/shared/hooks/useModal'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/Button'
import { Dropdown } from '@/shared/ui/Dropdown'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { GlidingList } from '@/shared/ui/GlidingList'
import { CloseIcon, SearchIcon } from '@/shared/ui/icons'
import { readFilters, refineSearchResults, withParams, YEARS } from './filters'
import { SearchResultRow } from './SearchResultRow'
import { useText } from '@/shared/i18n'

interface Props {
  onClose: () => void
}

export function SearchPanel({ onClose }: Props) {
  const text = useText()
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  // Query and filters live in the address next to ?search=open, so going
  // back from a film restores them. The text box is a draft written there
  // once typing pauses.
  const paramsKey = searchParams.toString()
  const filters = useMemo(() => readFilters(new URLSearchParams(paramsKey)), [paramsKey])
  const urlQuery = searchParams.get('q') ?? ''
  const [input, setInput] = useState(urlQuery)
  const query = useDebounce(input.trim())
  const isSearching = query !== ''
  const { genre, year, sort } = filters

  const dialogRef = useModal(onClose)

  const { data: genres = [] } = useQuery(movieQueries.genres())
  const genreNames = useMemo(
    () => new Map(genres.map(item => [item.id, item.name])),
    [genres],
  )

  const feed = useMovieFeed(
    isSearching ? movieQueries.search(query, year) : movieQueries.discover(filters),
    true,
  )
  const movies = useMemo(
    () => (isSearching ? refineSearchResults(feed.movies, filters) : feed.movies),
    [feed.movies, isSearching, filters],
  )

  const sentinelRef = useInfiniteScroll(
    feed.fetchNextPage,
    feed.hasNextPage && !feed.isFetchingNextPage && !feed.error,
  )

  const updateParams = useCallback(
    (patch: Partial<Record<keyof DiscoverFilters | 'q', string>>) => {
      // Read the live address: the delayed query update may land after a
      // filter has already changed it. Replace, not push, so refining a
      // search does not fill the history; the state keeps the note that
      // this tab opened the panel.
      setSearchParams(
        withParams(new URLSearchParams(window.location.search), patch),
        { replace: true, state: location.state },
      )
    },
    [setSearchParams, location.state],
  )

  useEffect(() => {
    if (query !== urlQuery) {
      updateParams({ q: query })
    }
  }, [query, urlQuery, updateParams])

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      className="fixed inset-0 z-50 p-3 outline-none sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={text.search.dialog}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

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
                placeholder={text.search.placeholder}
                aria-label={text.search.field}
                autoFocus
                className="h-12 w-full rounded-xl bg-surface pl-12 pr-4 ring-1 ring-line placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </label>

            <Button
              variant="ghost"
              size="icon-lg"
              onClick={onClose}
              aria-label={text.search.close}
              shape="rounded"
            >
              <CloseIcon />
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <Dropdown
              label={text.search.genre}
              value={genre}
              onChange={value => updateParams({ genre: value })}
              options={[
                { value: '', label: text.search.allGenres },
                ...genres.map(item => ({ value: String(item.id), label: item.name })),
              ]}
            />

            <Dropdown
              label={text.search.year}
              value={year}
              onChange={value => updateParams({ year: value })}
              options={[
                { value: '', label: text.search.anyYear },
                ...YEARS.map(item => ({ value: item, label: item })),
              ]}
            />

            <Dropdown
              label={text.search.sortBy}
              value={sort}
              onChange={value => updateParams({ sort: value as SortKey })}
              options={SORT_KEYS.map(value => ({
                value,
                // Search results arrive ordered by relevance.
                label: isSearching && value === 'popular' ? text.search.bestMatch : text.search.sort[value],
              }))}
            />
          </div>
        </div>

        <div className="scrollbar-none min-h-0 flex-1 overflow-y-auto p-3">
          {feed.isPending && <ResultsSkeleton />}

          {/* Tells screen readers the list has changed as they typed. */}
          <p role="status" className="sr-only">
            {!feed.isPending && !feed.isPlaceholderData && movies.length > 0
              ? text.search.found(movies.length)
              : ''}
          </p>

          {!feed.isPending && !feed.error && movies.length === 0 && (
            <p role="status" className="px-4 py-12 text-center text-muted">
              {text.search.empty}
            </p>
          )}

          {movies.length > 0 && (
            <GlidingList
              items={movies}
              getKey={movie => movie.id}
              className={cn('transition-opacity', feed.isPlaceholderData && 'opacity-50')}
              renderItem={(movie, _index, onFocus) => (
                <SearchResultRow movie={movie} genreNames={genreNames} onFocus={onFocus} />
              )}
            />
          )}

          {feed.error && (
            <ErrorMessage
              error={feed.error}
              onRetry={() => (movies.length > 0 ? feed.fetchNextPage() : feed.refetch())}
            />
          )}

          <div ref={sentinelRef} className="flex justify-center pt-2">
            {feed.hasNextPage && !feed.error && (
              <Button
                variant="secondary"
                size="sm"
                shape="rounded"
                // Not `disabled`: that would drop the keyboard focus it holds.
                aria-disabled={feed.isFetchingNextPage}
                onClick={() => !feed.isFetchingNextPage && feed.fetchNextPage()}
              >
                {feed.isFetchingNextPage ? text.home.loading : text.home.loadMore}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function ResultsSkeleton() {
  return (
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
  )
}
