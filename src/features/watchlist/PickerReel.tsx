import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CARD_URL, POSTER_URL } from '@/entities/movie/api'
import type { MovieSummary } from '@/features/watchlist/store'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { CloseIcon, ShuffleIcon, StarIcon } from '@/shared/ui/icons'

// How many times the list runs past before the reel can stop.
const LAPS = 4
const SPIN_MS = 4200

interface Props {
  movies: MovieSummary[]
  onClose: () => void
}

function pickIndex(count: number, avoid?: number) {
  if (count < 2) {
    return 0
  }

  let next = Math.floor(Math.random() * count)

  // A second spin should not land on the same film.
  while (next === avoid) {
    next = Math.floor(Math.random() * count)
  }

  return next
}

// "Pick for me": the saved films run through a cinemascope frame like a
// reel of film, slow down and stop on one of them.
export function PickerReel({ movies, onClose }: Props) {
  const [reducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [spin, setSpin] = useState(() => ({
    id: 0,
    pick: pickIndex(movies.length),
  }))
  // Which spin has started moving and which has come to rest.
  const [movingSpin, setMovingSpin] = useState(-1)
  const [stoppedSpin, setStoppedSpin] = useState(-1)

  const isMoving = movingSpin === spin.id
  // Without motion the reel simply shows its pick.
  const isStopped = reducedMotion || stoppedSpin === spin.id
  const chosen = movies[spin.pick]

  // The strip repeats the list a few times and ends on the chosen film.
  const strip = useMemo(
    () =>
      Array.from({ length: LAPS * movies.length + spin.pick + 1 }, (_, index) =>
        movies[index % movies.length],
      ),
    [movies, spin.pick],
  )
  const target = strip.length - 1

  useEffect(() => {
    if (reducedMotion) {
      return
    }

    // Two frames: the first paints the strip at its start, the second
    // starts the transition from there.
    let second = 0
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setMovingSpin(spin.id))
    })

    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(second)
    }
  }, [spin.id, reducedMotion])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    const { overflow } = document.body.style

    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  const spinAgain = () => {
    setSpin(current => ({
      id: current.id + 1,
      pick: pickIndex(movies.length, current.pick),
    }))
  }

  const offset = isMoving || reducedMotion ? target : 0

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Pick a film for tonight"
    >
      <div
        className="absolute inset-0 animate-pop bg-black/85 backdrop-blur-md"
        onClick={onClose}
      />

      <div className="relative w-full max-w-3xl animate-pop">
        <div className="mb-5 flex items-center justify-between">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-amber-400">
            {isStopped ? "Tonight's pick" : 'Rolling the reel…'}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-lg text-white/60 transition hover:text-white"
          >
            <CloseIcon />
          </button>
        </div>

        {/* The projector gate: a cinemascope window with letterbox bars. */}
        <div className="overflow-hidden rounded-xl bg-black ring-1 ring-white/15">
          <div className="h-5 bg-black sm:h-8" />

          <div className="relative aspect-[2.39/1] overflow-hidden">
            <div
              key={spin.id}
              className="absolute inset-x-0 top-0"
              style={{
                height: `${strip.length * 100}%`,
                transform: `translateY(-${(offset / strip.length) * 100}%)`,
                transition: isMoving
                  ? `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.75, 0.15, 1)`
                  : 'none',
              }}
              onTransitionEnd={() => setStoppedSpin(spin.id)}
            >
              {strip.map((movie, index) => {
                const image = movie.backdrop_path
                  ? CARD_URL + movie.backdrop_path
                  : movie.poster_path && POSTER_URL + movie.poster_path

                return (
                  <div
                    key={index}
                    className="relative w-full"
                    style={{ height: `${100 / strip.length}%` }}
                  >
                    {image && (
                      <img
                        src={image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                )
              })}
            </div>

            {/* Viewfinder marks in the corners. */}
            <span className="pointer-events-none absolute left-3 top-3 size-5 border-l-2 border-t-2 border-amber-400/80" />
            <span className="pointer-events-none absolute right-3 top-3 size-5 border-r-2 border-t-2 border-amber-400/80" />
            <span className="pointer-events-none absolute bottom-3 left-3 size-5 border-b-2 border-l-2 border-amber-400/80" />
            <span className="pointer-events-none absolute bottom-3 right-3 size-5 border-b-2 border-r-2 border-amber-400/80" />
          </div>

          <div className="h-5 bg-black sm:h-8" />
        </div>

        <div
          className={`mt-6 transition duration-500 ${
            isStopped ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
          }`}
          aria-live="polite"
        >
          {isStopped && (
            <>
              <h2 className="font-display text-5xl leading-none tracking-[0.03em] sm:text-6xl">
                {chosen.title}
              </h2>
              <p className="mt-2 flex items-center gap-2 font-mono text-xs text-white/60">
                {chosen.release_date.slice(0, 4)}
                {chosen.vote_average > 0 && (
                  <>
                    <span aria-hidden="true">—</span>
                    <span className="flex items-center gap-1 text-white">
                      <StarIcon className="text-amber-400" />
                      {chosen.vote_average.toFixed(1)}
                    </span>
                  </>
                )}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={`/movie/${chosen.id}`}
                  className={buttonStyles('primary', 'md', 'h-12! px-6!')}
                >
                  Watch this tonight
                </Link>
                {movies.length > 1 && (
                  <button
                    type="button"
                    onClick={spinAgain}
                    className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-white/10 px-6 font-semibold ring-1 ring-white/20 backdrop-blur-md transition hover:bg-white/20"
                  >
                    <ShuffleIcon />
                    Spin again
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
