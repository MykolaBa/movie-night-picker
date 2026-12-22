import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMovieImage } from '@/entities/movie/model'
import type { MovieSummary } from '@/entities/movie/model'
import { MovieMeta } from '@/entities/movie/ui/MovieMeta'
import { usePrefersReducedMotion } from '@/shared/hooks/useMediaQuery'
import { useModal } from '@/shared/hooks/useModal'
import { formatYear } from '@/shared/lib/format'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { CloseIcon, ShuffleIcon } from '@/shared/ui/icons'
import { useText } from '@/shared/i18n'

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
  const text = useText()
  const reducedMotion = usePrefersReducedMotion()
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
      Array.from({ length: LAPS + 1 }, () => movies)
        .flat()
        .slice(0, LAPS * movies.length + spin.pick + 1),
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

  const dialogRef = useModal(onClose)

  const spinAgain = () => {
    setSpin(current => ({
      id: current.id + 1,
      pick: pickIndex(movies.length, current.pick),
    }))
  }

  const offset = isMoving || reducedMotion ? target : 0

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 text-white outline-none"
      role="dialog"
      aria-modal="true"
      aria-label={text.picker.dialog}
    >
      <div
        className="absolute inset-0 animate-pop bg-black/85 backdrop-blur-md"
        onClick={onClose}
      />

      <div className="relative w-full max-w-3xl animate-pop">
        <div className="mb-5 flex items-center justify-between">
          <p className="type-label text-gold">
            {isStopped ? text.picker.pick : text.picker.rolling}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label={text.picker.close}
            className={buttonStyles({ variant: 'ghost-on-image', size: 'icon' })}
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
                const image = getMovieImage(movie)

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
            <span className="pointer-events-none absolute left-3 top-3 size-5 border-l-2 border-t-2 border-gold/80" />
            <span className="pointer-events-none absolute right-3 top-3 size-5 border-r-2 border-t-2 border-gold/80" />
            <span className="pointer-events-none absolute bottom-3 left-3 size-5 border-b-2 border-l-2 border-gold/80" />
            <span className="pointer-events-none absolute bottom-3 right-3 size-5 border-b-2 border-r-2 border-gold/80" />
          </div>

          <div className="h-5 bg-black sm:h-8" />
        </div>

        <div
          className={`mt-6 transition duration-500 ${
            isStopped ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
          }`}
          aria-live="polite"
        >
          {isStopped && chosen && (
            <>
              <h2 className="type-display text-5xl/[1.05] sm:text-6xl/[1.05]">
                {chosen.title}
              </h2>
              <MovieMeta
                className="mt-2"
                onImage
                facts={[formatYear(chosen.releaseDate)]}
                rating={chosen.rating}
              />

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={`/movie/${chosen.id}`}
                  className={buttonStyles({ variant: 'cta', size: 'lg' })}
                >
                  {text.picker.watch}
                </Link>
                {movies.length > 1 && (
                  <button
                    type="button"
                    onClick={spinAgain}
                    className={buttonStyles({ variant: 'glass', size: 'lg' })}
                  >
                    <ShuffleIcon />
                    {text.picker.again}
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
