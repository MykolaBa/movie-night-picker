import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BACKDROP_URL, CARD_URL, POSTER_URL } from '@/entities/movie/api'
import type { MovieDetails } from '@/entities/movie/api'
import { MovieCardVideo } from '@/features/video/MovieCardVideo'
import { PickerReel } from '@/features/watchlist/PickerReel'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { Container } from '@/shared/ui/Container'
import { Dropdown } from '@/shared/ui/Dropdown'
import { EmptyState } from '@/shared/ui/EmptyState'
import { BookmarkIcon, ShuffleIcon, StarIcon } from '@/shared/ui/icons'
import { useGlidingHighlight } from '@/shared/hooks/useGlidingHighlight'
import { useMovieDetails } from '@/entities/movie/useMovieDetails'
import { toggleFavorite, useFavorites } from '@/features/watchlist/store'
import type { MovieSummary } from '@/features/watchlist/store'

const LEAVE_MS = 300
const HOVER_DELAY = 150

const SORT_OPTIONS = [
  { value: 'added', label: 'Order added' },
  { value: 'rating', label: 'Top rated' },
  { value: 'runtime', label: 'Shortest first' },
  { value: 'newest', label: 'Newest' },
]

function pad(value: number) {
  return String(value).padStart(2, '0')
}

function formatRuntime(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  return hours ? `${hours}h ${rest}m` : `${rest}m`
}

interface RowProps {
  movie: MovieSummary
  details: MovieDetails | undefined
  number: number
  leaving: boolean
  onRemove: () => void
  onFocus: () => void
}

// One line of the programme. The still turns into a clip on hover, like
// the cards on the home page.
function ProgrammeRow({ movie, details, number, leaving, onRemove, onFocus }: RowProps) {
  const [showVideo, setShowVideo] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const image = movie.backdrop_path
    ? CARD_URL + movie.backdrop_path
    : movie.poster_path && POSTER_URL + movie.poster_path
  // Genres are left out on phones, where they would wrap the row.
  const facts = [
    { text: movie.release_date.slice(0, 4), wide: false },
    {
      text: details?.runtime ? formatRuntime(details.runtime) : '',
      wide: false,
    },
    {
      text: details?.genres
        .slice(0, 2)
        .map(genre => genre.name)
        .join(' / ') ?? '',
      wide: true,
    },
  ].filter(fact => fact.text)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  return (
    // Collapses its own height when the film is removed, so the rows
    // below slide up instead of jumping.
    <div
      className={`grid transition-[grid-template-rows,opacity,translate] duration-300 ease-out ${
        leaving ? 'grid-rows-[0fr] -translate-x-4 opacity-0' : 'grid-rows-[1fr]'
      }`}
    >
      <div className="overflow-hidden">
        <div
          className="flex items-center gap-4 border-b border-line p-3 sm:gap-6"
          onMouseEnter={() => {
            if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
              timerRef.current = setTimeout(() => setShowVideo(true), HOVER_DELAY)
            }
          }}
          onMouseLeave={() => {
            clearTimeout(timerRef.current)
            setShowVideo(false)
          }}
        >
          <span className="w-6 shrink-0 font-mono text-sm text-accent">
            {pad(number)}
          </span>

          <Link
            to={`/movie/${movie.id}`}
            onFocus={onFocus}
            className="group/row flex min-w-0 flex-1 items-center gap-4 rounded-lg sm:gap-6"
          >
            <div className="relative aspect-[2.39/1] w-24 shrink-0 overflow-hidden rounded-lg bg-surface ring-1 ring-line transition group-hover/row:ring-accent sm:w-56">
              {image && (
                <img
                  src={image}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              )}
              {showVideo && <MovieCardVideo movieId={movie.id} />}
            </div>

            <div className="min-w-0">
              <p className="truncate font-display text-2xl leading-none tracking-[0.03em] transition-colors group-hover/row:text-accent sm:text-4xl">
                {movie.title}
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 font-mono text-xs uppercase tracking-[0.12em] text-muted">
                {facts.map((fact, index) => (
                  <span
                    key={fact.text}
                    className={`flex items-center gap-2 ${fact.wide ? 'max-sm:hidden' : ''}`}
                  >
                    {index > 0 && <span aria-hidden="true">—</span>}
                    {fact.text}
                  </span>
                ))}
                {movie.vote_average > 0 && (
                  <span className="flex items-center gap-2">
                    <span aria-hidden="true">—</span>
                    <span className="flex items-center gap-1 text-ink">
                      <StarIcon className="text-accent" />
                      {movie.vote_average.toFixed(1)}
                    </span>
                  </span>
                )}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onRemove}
            onFocus={onFocus}
            aria-label={`Remove ${movie.title} from watchlist`}
            title="Remove from watchlist"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-raised/60 text-lg text-accent ring-1 ring-line backdrop-blur-md transition hover:text-ink hover:ring-accent"
          >
            <BookmarkIcon filled />
          </button>
        </div>
      </div>
    </div>
  )
}

// The watchlist as a screening programme: a banner with tonight's line-up,
// a "Pick for me" reel, and numbered rows that can be sorted.
export function WatchlistPage() {
  const favorites = useFavorites()
  const listRef = useRef<HTMLOListElement>(null)
  const highlightRef = useRef<HTMLLIElement>(null)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [sort, setSort] = useState('added')
  const [leavingIds, setLeavingIds] = useState<number[]>([])
  const [isPicking, setIsPicking] = useState(false)
  const { byId: details, isComplete } = useMovieDetails(
    favorites.map(movie => movie.id),
  )

  const sorted = useMemo(() => {
    const list = [...favorites]

    if (sort === 'rating') {
      list.sort((a, b) => b.vote_average - a.vote_average)
    }

    if (sort === 'newest') {
      list.sort((a, b) => b.release_date.localeCompare(a.release_date))
    }

    if (sort === 'runtime') {
      // Films whose length is not known yet go last.
      const length = (id: number) => details.get(id)?.runtime || Infinity

      list.sort((a, b) => length(a.id) - length(b.id))
    }

    return list
  }, [favorites, sort, details])

  useGlidingHighlight(listRef, highlightRef, hoveredIndex, sorted)

  const remove = (movie: MovieSummary) => {
    setHoveredIndex(null)
    setLeavingIds(current => [...current, movie.id])
    setTimeout(() => {
      toggleFavorite(movie)
      setLeavingIds(current => current.filter(id => id !== movie.id))
    }, LEAVE_MS)
  }

  const closePicker = useCallback(() => setIsPicking(false), [])

  if (favorites.length === 0) {
    return (
      <EmptyState
        title="Your programme is empty"
        text="Save films with the bookmark and they will line up here for movie night."
      >
        <Link to="/" className={buttonStyles('primary')}>
          Browse movies
        </Link>
      </EmptyState>
    )
  }

  const totalMinutes = favorites.reduce(
    (sum, movie) => sum + (details.get(movie.id)?.runtime ?? 0),
    0,
  )
  const lead = favorites.find(movie => movie.backdrop_path) ?? favorites[0]

  return (
    <>
      {/* Same letterbox frame as the home and movie pages. */}
      <section
        className="relative flex flex-col overflow-hidden bg-black text-white [--bar:0px] sm:[--bar:4rem]"
        style={{ height: 'max(56svh, 26rem)' }}
      >
        {lead.backdrop_path && (
          <img
            src={BACKDROP_URL + lead.backdrop_path}
            alt=""
            className="absolute -inset-px size-[calc(100%+2px)] max-w-none animate-pop object-cover object-top"
          />
        )}
        <div className="absolute inset-0 bg-linear-to-r from-black/90 via-black/60 to-black/20" />
        <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/70 to-transparent sm:hidden" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-(--bar) origin-top animate-letterbox bg-black"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-(--bar) origin-bottom animate-letterbox bg-black"
        />

        <Container className="relative flex flex-1 flex-col justify-end pb-[calc(var(--bar)+2.5rem)] pt-24">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.18em] text-amber-400">
            <span>Tonight's programme</span>
            <span className="text-white/40">—</span>
            <span className="text-white/70">
              {pad(favorites.length)} {favorites.length === 1 ? 'film' : 'films'}
            </span>
            {isComplete && totalMinutes > 0 && (
              <>
                <span className="text-white/40">—</span>
                <span className="text-white/70">{formatRuntime(totalMinutes)}</span>
              </>
            )}
          </p>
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
              className="group/cta inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-amber-400 pl-5 pr-6 font-semibold text-black shadow-[0_8px_30px_-8px] shadow-amber-400/60 transition hover:bg-amber-300"
            >
              <ShuffleIcon className="transition-transform duration-500 group-hover/cta:rotate-180" />
              Pick for me
            </button>
          </div>
        </Container>
      </section>

      <Container className="max-w-5xl py-12">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            Running order
          </p>
          <Dropdown
            label="Sort by"
            value={sort}
            onChange={setSort}
            options={SORT_OPTIONS}
          />
        </div>

        <ol
          ref={listRef}
          onPointerLeave={() => setHoveredIndex(null)}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setHoveredIndex(null)
            }
          }}
          className="relative border-t border-line"
        >
          <li
            ref={highlightRef}
            role="none"
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 rounded-xl bg-raised transition-[transform,height,opacity] duration-200 ease-out ${
              hoveredIndex === null ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {sorted.map((movie, index) => (
            <li
              key={movie.id}
              data-index={index}
              onPointerMove={() => setHoveredIndex(index)}
              className="relative"
            >
              <ProgrammeRow
                movie={movie}
                details={details.get(movie.id)}
                number={index + 1}
                leaving={leavingIds.includes(movie.id)}
                onRemove={() => remove(movie)}
                onFocus={() => setHoveredIndex(index)}
              />
            </li>
          ))}
        </ol>
      </Container>

      {isPicking && <PickerReel movies={favorites} onClose={closePicker} />}
    </>
  )
}
