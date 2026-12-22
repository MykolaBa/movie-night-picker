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
import { ArrowRightIcon, PauseIcon, PlayIcon, VolumeIcon } from '@/shared/ui/icons'
import { HeroText, LetterboxHero } from '@/shared/ui/LetterboxHero'
import { useText } from '@/shared/i18n'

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
  // The first picture is on screen.
  onReady?: () => void
}

// Full-width opener of the home page: trailers of the given films play one
// after another inside cinemascope letterbox bars. A reel of thin segments
// at the bottom shows which film is on and how far its trailer has run.
export function HeroVideo({ movies, onReady }: Props) {
  const text = useText()
  const sectionRef = useRef<HTMLElement>(null)
  const fillRef = useRef<HTMLSpanElement>(null)
  const [index, setIndex] = useState(0)
  const [inView, setInView] = useState(true)
  // Stopped by the viewer: the film on screen stays, as a still.
  const [isHeld, setIsHeld] = useState(false)
  // Trailers wait for the first picture, so they do not slow it down.
  const [hasPicture, setHasPicture] = useState(false)
  const [muted, setMuted] = useState(true)
  const [playingKey, setPlayingKey] = useState<string>()
  const reducedMotion = usePrefersReducedMotion()

  // The list can shrink under the index when the feed refreshes.
  const movie = movies[index % movies.length] ?? movies[0]
  const movieCount = movies.length
  const { videoKey, skipVideo } = useMovieVideo(movie.id, 'trailer')
  // No video for people who asked for less motion. Scrolled out of view it
  // stays loaded but paused, and carries on from the same moment on return.
  const activeKey = !reducedMotion && hasPicture ? videoKey : undefined
  const isPlaying = activeKey !== undefined && playingKey === activeKey
  const isRunning = !reducedMotion && inView && !isHeld && movieCount > 1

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

  // Holding a still image freezes its segment where it is; letting go fills
  // the rest over a fresh turn, like the timer above.
  useEffect(() => {
    const fill = fillRef.current

    if (!fill || activeKey || reducedMotion) {
      return
    }

    if (isHeld) {
      fill.style.width = getComputedStyle(fill).width
      fill.style.transition = 'none'
    } else if (shownSlideRef.current) {
      fill.style.transition = `width ${IMAGE_SLIDE_MS}ms linear`
      fill.style.width = '100%'
    }
    // Only pressing the button does this, not a change of film.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [isHeld])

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
      preview={movie.backdropPath && IMAGE_URL.preview + movie.backdropPath}
      onImageSettled={() => {
        setHasPicture(true)
        onReady?.()
      }}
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
              paused={!inView || isHeld}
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
      layout="spread"
    >
        <HeroText>
          <MovieMeta
            variant="eyebrow"
            onImage
            label={text.home.nowShowing}
            facts={[`${pad(index + 1)} / ${pad(movieCount)}`, formatYear(movie.releaseDate)]}
            rating={movie.rating}
          />

          <h1 className="type-hero mt-1 line-clamp-3 max-w-4xl sm:line-clamp-2">
            {movie.title}
          </h1>
        </HeroText>

        <div>
          <div className="flex flex-wrap items-center gap-3">
            {/* Solid gold, with an arrow that steps forward on hover. */}
            <Link
              to={`/movie/${movie.id}`}
              className={buttonStyles({ variant: 'cta', size: 'lg', icon: 'end', className: 'group/cta' })}
            >
              {text.home.viewDetails}
              <ArrowRightIcon className="transition-transform duration-300 group-hover/cta:translate-x-1" />
            </Link>

            {/* Frosted glass over the picture. */}
            <FavoriteButton movie={movie} withLabel variant="glass" size="lg" />

            {!reducedMotion && (
              <button
                type="button"
                onClick={() => setIsHeld(current => !current)}
                aria-label={isHeld ? text.home.playTrailers : text.home.pauseTrailers}
                className={buttonStyles({ variant: 'glass', size: 'icon-lg' })}
              >
                {isHeld ? <PlayIcon /> : <PauseIcon />}
              </button>
            )}

            {isPlaying && (
              <button
                type="button"
                onClick={() => setMuted(current => !current)}
                aria-label={muted ? text.home.soundOn : text.home.soundOff}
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

              <div className="flex gap-1.5" role="group" aria-label={text.home.featured}>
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

              <span className="text-white/60">{pad(movieCount)}</span>
            </div>
          )}
        </div>
    </LetterboxHero>
  )
}
