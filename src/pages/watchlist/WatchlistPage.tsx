import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { MovieSummary } from '@/entities/movie/model'
import { MovieMeta } from '@/entities/movie/ui/MovieMeta'
import { useMovieDetails } from '@/entities/movie/queries'
import { PickerReel } from '@/features/watchlist/PickerReel'
import { sortWatchlist, WATCHLIST_SORTS } from '@/features/watchlist/sortWatchlist'
import type { WatchlistSort } from '@/features/watchlist/sortWatchlist'
import { toggleFavorite, useFavorites } from '@/features/watchlist/store'
import { IMAGE_URL } from '@/shared/api/tmdb'
import { usePageTitle } from '@/shared/hooks/usePageTitle'
import { formatRuntime, pad } from '@/shared/lib/format'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { Container } from '@/shared/ui/Container'
import { Dropdown } from '@/shared/ui/Dropdown'
import { EmptyState } from '@/shared/ui/EmptyState'
import { GlidingList } from '@/shared/ui/GlidingList'
import { ShuffleIcon } from '@/shared/ui/icons'
import { HeroText, LetterboxHero } from '@/shared/ui/LetterboxHero'
import { ProgrammeRow } from './ProgrammeRow'
import { useText } from '@/shared/i18n'

// How long a removed row takes to fold away before it leaves the list.
const LEAVE_MS = 300

// Removes a film after its row has folded away; the timers stop if the
// page closes first. Someone removing films from the keyboard is moved on to
// the next row's button, since the one they pressed leaves with its row.
function useAnimatedRemoval(filmCount: number) {
  const rowsRef = useRef<HTMLDivElement>(null)
  const nextFocus = useRef<number>(null)
  const [leavingIds, setLeavingIds] = useState<number[]>([])
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const pending = timers.current

    return () => pending.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    if (nextFocus.current === null) {
      return
    }

    const buttons = [
      ...(rowsRef.current?.querySelectorAll<HTMLElement>('[data-remove]') ?? []),
    ]
    // Nothing left: the empty page's "{text.errors.browse}" link.
    const target =
      buttons[nextFocus.current] ??
      buttons.at(-1) ??
      document.querySelector<HTMLElement>('main a')

    nextFocus.current = null
    target?.focus()
  }, [filmCount])

  const remove = (movie: MovieSummary, index: number) => {
    setLeavingIds(current => [...current, movie.id])

    const timer = setTimeout(() => {
      timers.current.delete(timer)

      if (rowsRef.current?.querySelector('[data-remove]:focus-visible')) {
        nextFocus.current = index
      }

      toggleFavorite(movie)
      setLeavingIds(current => current.filter(id => id !== movie.id))
    }, LEAVE_MS)

    timers.current.add(timer)
  }

  return { rowsRef, leavingIds, remove }
}

// The watchlist as a screening programme: a banner with tonight's line-up,
// a "Pick for me" reel, and numbered rows that can be sorted.
export function WatchlistPage() {
  const text = useText()
  usePageTitle(text.watchlist.title)

  const saved = useFavorites()
  const [sort, setSort] = useState<WatchlistSort>('added')
  const [isPicking, setIsPicking] = useState(false)
  const { rowsRef, leavingIds, remove } = useAnimatedRemoval(saved.length)
  const { byId: details, isComplete } = useMovieDetails(
    saved.map(movie => movie.id),
  )

  // Films are saved with the name they had then; the details have it in the
  // language in use now.
  const favorites = useMemo(
    () => saved.map(movie => details.get(movie.id) ?? movie),
    [saved, details],
  )

  const sorted = useMemo(
    () => sortWatchlist(favorites, sort, id => details.get(id)?.runtime),
    [favorites, sort, details],
  )

  const closePicker = useCallback(() => setIsPicking(false), [])

  if (favorites.length === 0) {
    return (
      <EmptyState
        title={text.watchlist.empty}
        text={text.watchlist.emptyText}
      >
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/pick" className={buttonStyles()}>
            {text.evening.start}
          </Link>
          <Link to="/" className={buttonStyles({ variant: 'secondary' })}>
            {text.errors.browse}
          </Link>
        </div>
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
        preview={lead?.backdropPath && IMAGE_URL.preview + lead.backdropPath}
      >
        <HeroText>
          <MovieMeta
            variant="eyebrow"
            onImage
            label={text.watchlist.programme}
            facts={[
              `${pad(favorites.length)} ${text.watchlist.films(favorites.length)}`,
              isComplete && formatRuntime(totalMinutes),
            ]}
          />
          <h1 className="type-hero mt-1">
            {text.watchlist.title}
          </h1>
          <p className="mt-3 max-w-xl text-white/85">
            {text.watchlist.intro}
          </p>
        </HeroText>

        <div className="mt-7">
          <button
            type="button"
            onClick={() => setIsPicking(true)}
            className={buttonStyles({ variant: 'cta', size: 'lg', icon: 'start', className: 'group/cta' })}
          >
            <ShuffleIcon className="transition-transform duration-500 group-hover/cta:rotate-180" />
            {text.watchlist.pick}
          </button>
        </div>
      </LetterboxHero>

      <Container width="narrow" className="py-12">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="type-label text-muted">
            {text.watchlist.order}
          </p>
          <Dropdown
            label={text.search.sortBy}
            value={sort}
            onChange={value => setSort(value as WatchlistSort)}
            options={WATCHLIST_SORTS.map(key => ({
              value: key,
              label: text.watchlist.sort[key],
            }))}
          />
        </div>

        <div ref={rowsRef}>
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
                onRemove={() => remove(movie, index)}
                onFocus={onFocus}
              />
            )}
          />
        </div>
      </Container>

      {isPicking && <PickerReel movies={favorites} onClose={closePicker} />}
    </>
  )
}
