import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { MovieSummary } from '@/entities/movie/model'
import { MovieMeta } from '@/entities/movie/ui/MovieMeta'
import { useMovieDetails } from '@/entities/movie/queries'
import { PickerReel } from '@/features/watchlist/PickerReel'
import { sortWatchlist, WATCHLIST_SORT_OPTIONS } from '@/features/watchlist/sortWatchlist'
import type { WatchlistSort } from '@/features/watchlist/sortWatchlist'
import { toggleFavorite, useFavorites } from '@/features/watchlist/store'
import { IMAGE_URL } from '@/shared/api/tmdb'
import { formatRuntime, pad } from '@/shared/lib/format'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { Container } from '@/shared/ui/Container'
import { Dropdown } from '@/shared/ui/Dropdown'
import { EmptyState } from '@/shared/ui/EmptyState'
import { GlidingList } from '@/shared/ui/GlidingList'
import { ShuffleIcon } from '@/shared/ui/icons'
import { LetterboxHero } from '@/shared/ui/LetterboxHero'
import { ProgrammeRow } from './ProgrammeRow'

// How long a removed row takes to fold away before it leaves the list.
const LEAVE_MS = 300

// Removes a film after its row has folded away; the timers stop if the
// page closes first.
function useAnimatedRemoval() {
  const [leavingIds, setLeavingIds] = useState<number[]>([])
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const pending = timers.current

    return () => pending.forEach(clearTimeout)
  }, [])

  const remove = (movie: MovieSummary) => {
    setLeavingIds(current => [...current, movie.id])

    const timer = setTimeout(() => {
      timers.current.delete(timer)
      toggleFavorite(movie)
      setLeavingIds(current => current.filter(id => id !== movie.id))
    }, LEAVE_MS)

    timers.current.add(timer)
  }

  return { leavingIds, remove }
}

// The watchlist as a screening programme: a banner with tonight's line-up,
// a "Pick for me" reel, and numbered rows that can be sorted.
export function WatchlistPage() {
  const favorites = useFavorites()
  const [sort, setSort] = useState<WatchlistSort>('added')
  const [isPicking, setIsPicking] = useState(false)
  const { leavingIds, remove } = useAnimatedRemoval()
  const { byId: details, isComplete } = useMovieDetails(
    favorites.map(movie => movie.id),
  )

  const sorted = useMemo(
    () => sortWatchlist(favorites, sort, id => details.get(id)?.runtime),
    [favorites, sort, details],
  )

  const closePicker = useCallback(() => setIsPicking(false), [])

  if (favorites.length === 0) {
    return (
      <EmptyState
        title="Your programme is empty"
        text="Save films with the bookmark and they will line up here for movie night."
      >
        <Link to="/" className={buttonStyles()}>
          Browse movies
        </Link>
      </EmptyState>
    )
  }

  const totalMinutes = favorites.reduce(
    (sum, movie) => sum + (details.get(movie.id)?.runtime ?? 0),
    0,
  )
  // The banner shows the first saved film that has a still.
  const lead = favorites.find(movie => movie.backdropPath)

  return (
    <>
      <LetterboxHero
        height="max(56svh, 26rem)"
        image={lead?.backdropPath && IMAGE_URL.backdrop + lead.backdropPath}
      >
        <MovieMeta
          variant="eyebrow"
          onImage
          label="Tonight's programme"
          facts={[
            `${pad(favorites.length)} ${favorites.length === 1 ? 'film' : 'films'}`,
            isComplete && formatRuntime(totalMinutes),
          ]}
        />
        <h1 className="mt-3 font-display text-[clamp(3rem,min(8vw,12svh),6.5rem)] leading-[0.95] tracking-[0.03em]">
          Watchlist
        </h1>
        <p className="mt-3 max-w-xl text-white/70">
          Can't decide? Let the reel choose tonight's film for you.
        </p>

        <div className="mt-7">
          <button
            type="button"
            onClick={() => setIsPicking(true)}
            className={buttonStyles({ variant: 'cta', size: 'lg', icon: 'start', className: 'group/cta' })}
          >
            <ShuffleIcon className="transition-transform duration-500 group-hover/cta:rotate-180" />
            Pick for me
          </button>
        </div>
      </LetterboxHero>

      <Container width="narrow" className="py-12">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            Running order
          </p>
          <Dropdown
            label="Sort by"
            value={sort}
            onChange={value => setSort(value as WatchlistSort)}
            options={[...WATCHLIST_SORT_OPTIONS]}
          />
        </div>

        <GlidingList
          items={sorted}
          getKey={movie => movie.id}
          className="border-t border-line"
          renderItem={(movie, index, onFocus) => (
            <ProgrammeRow
              movie={movie}
              details={details.get(movie.id)}
              number={index + 1}
              leaving={leavingIds.includes(movie.id)}
              onRemove={() => remove(movie)}
              onFocus={onFocus}
            />
          )}
        />
      </Container>

      {isPicking && <PickerReel movies={favorites} onClose={closePicker} />}
    </>
  )
}
