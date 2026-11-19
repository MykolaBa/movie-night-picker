import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BACKDROP_URL } from '@/entities/movie/api'
import { useMovieVideo } from '@/features/video/useMovieVideo'
import type { MovieSummary } from '@/features/watchlist/store'
import { FavoriteButton } from '@/features/watchlist/FavoriteButton'
import { Container } from '@/shared/ui/Container'
import { ArrowRightIcon, StarIcon, VolumeIcon } from '@/shared/ui/icons'
import { YouTubePlayer } from '@/features/video/YouTubePlayer'

// Seconds skipped at the start of every trailer (studio logos).
const VIDEO_START = 10
// The longest one film stays on screen while its trailer plays.
const VIDEO_SLIDE_SECONDS = 30
// How long a film stays when it only has a still image.
const IMAGE_SLIDE_MS = 10_000
// How long to wait for a trailer that does not start before moving on.
const VIDEO_TIMEOUT_MS = 15_000

const HERO_HEIGHT = 'max(85svh, 32rem)'

// A 16:9 box that always covers the hero, whatever the hero's own shape.
// --hero-h is the hero's measured height.
const COVER_WIDTH = `max(100%, calc(var(--hero-h, ${HERO_HEIGHT}) * 16 / 9))`

function pad(value: number) {
  return String(value).padStart(2, '0')
}

interface Props {
  movies: MovieSummary[]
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
  const [reducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const movie = movies[index % movies.length]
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

    const intersection = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    )
    // The video is sized from the hero's real height so it always covers it.
    const resize = new ResizeObserver(([entry]) => {
      section.style.setProperty('--hero-h', `${entry.contentRect.height}px`)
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
    <section
      ref={sectionRef}
      // --bar is the height of the black letterbox bars: exactly the
      // header's height, so the header sits in the top bar and the bottom
      // bar mirrors it. Phones have no bars.
      className="relative flex flex-col overflow-hidden bg-black text-white [--bar:0px] sm:[--bar:4rem]"
      style={{ height: HERO_HEIGHT }}
    >
      {movie.backdrop_path && (
        <img
          key={movie.id}
          src={BACKDROP_URL + movie.backdrop_path}
          alt=""
          className="absolute inset-0 h-full w-full animate-pop object-cover object-top"
        />
      )}

      {activeKey && (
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
      )}

      {/* The hero stays dark in both themes so the text is always readable. */}
      <div className="absolute inset-0 bg-linear-to-r from-black/85 via-black/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-black/70 to-transparent" />
      {/* Phones have no top bar, so the see-through header needs a shade. */}
      <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/70 to-transparent sm:hidden" />

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-(--bar) origin-top animate-letterbox bg-black"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-(--bar) origin-bottom animate-letterbox bg-black"
      />

      {/*
        Two fixed anchors: the title block hangs from the top of the picture
        and the controls stand on its bottom edge. A title on two lines grows
        into the space between them, so nothing else ever moves.
      */}
      <Container className="relative flex min-h-0 flex-1 flex-col justify-between pb-[calc(var(--bar)+2rem)] pt-24 sm:pt-[calc(var(--bar)+3rem)]">
        <div>
          {/* Film metadata reads like a timecode: counter, year, rating. */}
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.18em] text-amber-400">
            <span>Now showing</span>
            <span className="text-white/40">—</span>
            <span>
              {pad(index + 1)} / {pad(movieCount)}
            </span>
            {movie.release_date && (
              <>
                <span className="text-white/40">—</span>
                <span className="text-white/70">{movie.release_date.slice(0, 4)}</span>
              </>
            )}
            {movie.vote_average > 0 && (
              <>
                <span className="text-white/40">—</span>
                <span className="flex items-center gap-1 text-white/70">
                  <StarIcon className="text-amber-400" />
                  {movie.vote_average.toFixed(1)}
                </span>
              </>
            )}
          </p>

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
              className="group/cta inline-flex h-12 items-center gap-3 rounded-full bg-amber-400 pl-6 pr-5 font-semibold text-black shadow-[0_8px_30px_-8px] shadow-amber-400/60 transition hover:bg-amber-300"
            >
              View details
              <ArrowRightIcon className="transition-transform duration-300 group-hover/cta:translate-x-1" />
            </Link>

            {/* Frosted glass over the picture. */}
            <FavoriteButton
              movie={movie}
              withLabel
              className="h-12! bg-white/10! px-6! text-white! ring-white/20! backdrop-blur-md hover:bg-white/20!"
            />

            {isPlaying && (
              <button
                type="button"
                onClick={() => setMuted(current => !current)}
                aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white/10 text-xl ring-1 ring-white/20 backdrop-blur-md transition hover:bg-white/20"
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
              <span className="text-amber-400">{pad(index + 1)}</span>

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
                            ? 'bg-amber-400/70'
                            : isCurrent
                              ? ''
                              : 'bg-white/30 group-hover/frame:bg-white/60'
                        }`}
                      >
                        {isCurrent && (
                          <span
                            ref={fillRef}
                            className="absolute inset-y-0 left-0 rounded-full bg-amber-400 shadow-[0_0_10px_1px] shadow-amber-400/70"
                          >
                            <span className="absolute right-0 top-1/2 size-2 -translate-y-1/2 translate-x-1/2 rounded-full bg-amber-300 shadow-[0_0_8px_2px] shadow-amber-400/80" />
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
      </Container>
    </section>
  )
}
