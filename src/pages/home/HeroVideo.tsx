import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { MovieSummary } from '@/entities/movie/model'
import { MovieMeta } from '@/entities/movie/ui/MovieMeta'
import { useMovieVideo } from '@/features/video/useMovieVideo'
import { YouTubePlayer } from '@/features/video/YouTubePlayer'
import { FavoriteButton } from '@/features/watchlist/FavoriteButton'
import { IMAGE_URL } from '@/shared/api/tmdb'
import { usePrefersReducedMotion } from '@/shared/hooks/useMediaQuery'
import { formatYear, pad } from '@/shared/lib/format'
import type { NonEmptyArray } from '@/shared/lib/nonEmpty'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { ArrowRightIcon, VolumeIcon } from '@/shared/ui/icons'
import { LetterboxHero } from '@/shared/ui/LetterboxHero'

// Seconds skipped at the start of every trailer (studio logos).
const VIDEO_START = 10
// The longest one film stays on screen while its trailer plays.
const VIDEO_SLIDE_SECONDS = 30
// How long a film stays when it only has a still image.
const IMAGE_SLIDE_MS = 10_000
// How long to wait for a trailer that does not start before moving on.
const VIDEO_TIMEOUT_MS = 15_000

export const HERO_HEIGHT = 'max(85svh, 32rem)'

// A 16:9 box that always covers the hero, whatever the hero's own shape.
// --hero-h is the hero's measured height.
const COVER_WIDTH = `max(100%, calc(var(--hero-h, ${HERO_HEIGHT}) * 16 / 9))`

interface Props {
  movies: NonEmptyArray<MovieSummary>
}

// Full-width opener of the home page: trailers of the given films play one
// after another inside cinemascope letterbox bars. A reel of thin segments
// at the bottom shows which film is on and how far its trailer has run.
export function HeroVideo({ movies }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const fillRef = useRef<HTMLSpanElement>(null)
  const [index, setIndex] = useState(0)
  const [inView, setInView] = useState(true)
  const [muted, setMuted] = useState(true)
  const [playingKey, setPlayingKey] = useState<string>()
  const reducedMotion = usePrefersReducedMotion()

  // The list can shrink under the index when the feed refreshes.
  const movie = movies[index % movies.length] ?? movies[0]
  const movieCount = movies.length
  const { videoKey, skipVideo } = useMovieVideo(movie.id, 'trailer')
  // No video for people who asked for less motion. Scrolled out of view it
  // stays loaded but paused, and carries on from the same moment on return.
  const activeKey = !reducedMotion ? videoKey : undefined
  const isPlaying = activeKey !== undefined && playingKey === activeKey
  const isRunning = !reducedMotion && inView && movieCount > 1

  const next = useCallback(
    () => setIndex(current => (current + 1) % movieCount),
    [movieCount],
  )

  useEffect(() => {
    const section = sectionRef.current

    if (!section) {
      return
    }

    // Both observers watch only the section, so each call has one entry.
    const intersection = new IntersectionObserver(([entry]) =>
      setInView(entry?.isIntersecting ?? true),
    )
    // The video is sized from the hero's real height so it always covers it.
    const resize = new ResizeObserver(([entry]) => {
      if (entry) {
        section.style.setProperty('--hero-h', `${entry.contentRect.height}px`)
      }
    })

    intersection.observe(section)
    resize.observe(section)

    return () => {
      intersection.disconnect()
      resize.disconnect()
    }
  }, [])

  // While a trailer plays, its own clock moves the reel on (see handleTime).
  // Otherwise a timer does: the still image's turn, or a trailer that never
  // started.
  useEffect(() => {
    if (!isRunning || isPlaying) {
      return
    }

    const timerId = setTimeout(
      next,
      activeKey ? VIDEO_TIMEOUT_MS : IMAGE_SLIDE_MS,
    )

    return () => clearTimeout(timerId)
  }, [index, isRunning, isPlaying, activeKey, next])

  // A new film starts its segment empty. Without a trailer the segment
  // fills over the still image's time; with one it waits for the trailer.
  // Only a change of film resets it: scrolling away and back keeps the
  // progress, just as the paused trailer keeps its place.
  const shownSlideRef = useRef<string>(undefined)

  useLayoutEffect(() => {
    const fill = fillRef.current
    const slide = `${index}:${activeKey ?? ''}`

    if (!fill || shownSlideRef.current === slide) {
      return
    }

    if (!isRunning && !reducedMotion) {
      // Wait until the banner is on screen to start this film's segment.
      return
    }

    shownSlideRef.current = slide
    fill.style.transition = 'none'
    fill.style.width = reducedMotion ? '100%' : '0%'
    void fill.offsetWidth

    if (isRunning && !activeKey) {
      fill.style.transition = `width ${IMAGE_SLIDE_MS}ms linear`
      fill.style.width = '100%'
    }
  }, [index, activeKey, isRunning, reducedMotion])

  const handleTime = (seconds: number, duration: number) => {
    const length = Math.min(VIDEO_SLIDE_SECONDS, duration - VIDEO_START)
    const progress = Math.min(1, Math.max(0, (seconds - VIDEO_START) / length))
    const fill = fillRef.current

    if (fill) {
      // Matches the player's tick, so the fill moves smoothly between reports.
      fill.style.transition = 'width 250ms linear'
      fill.style.width = `${progress * 100}%`
    }

    if (progress >= 1 && isRunning) {
      next()
    }
  }

  return (
    <LetterboxHero
      ref={sectionRef}
      height={HERO_HEIGHT}
      image={movie.backdropPath && IMAGE_URL.backdrop + movie.backdropPath}
      imageKey={movie.id}
      media={
        activeKey && (
          <div
            // Many trailers are wider than 16:9 and carry black bars at the
            // top and bottom; the extra zoom crops those away.
            className={`absolute left-1/2 top-1/2 aspect-video -translate-x-1/2 -translate-y-1/2 scale-[1.35] transition-opacity ${
              isPlaying ? 'opacity-100 duration-1000' : 'opacity-0 duration-75'
            }`}
            style={{ width: COVER_WIDTH }}
          >
            <YouTubePlayer
              key={activeKey}
              videoId={activeKey}
              muted={muted}
              paused={!inView}
              start={VIDEO_START}
              onPlaying={() => setPlayingKey(activeKey)}
              onPaused={() => setPlayingKey(undefined)}
              onEnded={next}
              onError={skipVideo}
              onTime={handleTime}
              className="h-full w-full"
            />
          </div>
        )
      }
      // Two fixed anchors: the title block hangs from the top of the
      // picture and the controls stand on its bottom edge. A title on two
      // lines grows into the space between, so nothing else ever moves.
      className="justify-between pb-[calc(var(--bar)+2rem)] sm:pt-[calc(var(--bar)+3rem)]"
    >
        <div>
          <MovieMeta
            variant="eyebrow"
            onImage
            label="Now showing"
            facts={[`${pad(index + 1)} / ${pad(movieCount)}`, formatYear(movie.releaseDate)]}
            rating={movie.rating}
          />

          {/* Sized by width and height so two lines always fit. */}
          <h1 className="mt-3 line-clamp-2 max-w-4xl font-display text-[clamp(2.75rem,min(7.5vw,10svh),6rem)] leading-[0.95] tracking-[0.03em]">
            {movie.title}
          </h1>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-3">
            {/* Solid gold, with an arrow that steps forward on hover. */}
            <Link
              to={`/movie/${movie.id}`}
              className={buttonStyles({ variant: 'cta', size: 'lg', icon: 'end', className: 'group/cta' })}
            >
              View details
              <ArrowRightIcon className="transition-transform duration-300 group-hover/cta:translate-x-1" />
            </Link>

            {/* Frosted glass over the picture. */}
            <FavoriteButton movie={movie} withLabel variant="glass" size="lg" />

            {isPlaying && (
              <button
                type="button"
                onClick={() => setMuted(current => !current)}
                aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
                className={buttonStyles({ variant: 'glass', size: 'icon-lg' })}
              >
                <VolumeIcon muted={muted} />
              </button>
            )}
          </div>

          {movieCount > 1 && (
            // The reel, framed by the film counter: short dashes for the
            // films, the current one long with a glowing playhead that runs
            // with the trailer. Watched films stay gold.
            <div className="mt-8 flex items-center gap-3 font-mono text-xs">
              <span className="text-gold">{pad(index + 1)}</span>

              <div className="flex gap-1.5" role="group" aria-label="Featured films">
                {movies.map((item, itemIndex) => {
                  const isCurrent = itemIndex === index
                  const isWatched = itemIndex < index

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setIndex(itemIndex)}
                      aria-label={item.title}
                      aria-current={isCurrent}
                      className="group/frame flex h-6 cursor-pointer items-center"
                    >
                      <span
                        className={`relative block h-0.5 rounded-full transition-[width,background-color] duration-500 ease-out ${
                          isCurrent ? 'w-16 bg-white/20' : 'w-5'
                        } ${
                          isWatched
                            ? 'bg-gold/70'
                            : isCurrent
                              ? ''
                              : 'bg-white/30 group-hover/frame:bg-white/60'
                        }`}
                      >
                        {isCurrent && (
                          <span
                            ref={fillRef}
                            className="absolute inset-y-0 left-0 rounded-full bg-gold shadow-[0_0_10px_1px] shadow-gold/70"
                          >
                            <span className="absolute right-0 top-1/2 size-2 -translate-y-1/2 translate-x-1/2 rounded-full bg-gold-light shadow-[0_0_8px_2px] shadow-gold/80" />
                          </span>
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>

              <span className="text-white/40">{pad(movieCount)}</span>
            </div>
          )}
        </div>
    </LetterboxHero>
  )
}
