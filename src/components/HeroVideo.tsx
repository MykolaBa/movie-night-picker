import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BACKDROP_URL } from '../api/tmdb'
import { useMovieVideo } from '../hooks/useMovieVideo'
import type { MovieSummary } from '../store/favorites'
import { FavoriteButton } from './FavoriteButton'
import { buttonStyles } from './ui/buttonStyles'
import { Container } from './ui/Container'
import { ExpandableText } from './ui/ExpandableText'
import { StarIcon, VolumeIcon } from './ui/icons'
import { YouTubePlayer } from './YouTubePlayer'

// How long one film stays on screen once its video is playing.
const VIDEO_SLIDE_MS = 30_000
// …and when there is only a still image, or the video will not start.
const IMAGE_SLIDE_MS = 10_000

const HERO_HEIGHT = 'max(85svh, 32rem)'

// A 16:9 box that always covers the hero, whatever the hero's own shape.
// --hero-h is the hero's measured height (it can grow to fit its text).
const COVER_WIDTH = `max(100%, calc(var(--hero-h, ${HERO_HEIGHT}) * 16 / 9))`


function pad(value: number) {
  return String(value).padStart(2, '0')
}

interface Props {
  movies: MovieSummary[]
}

// Full-width opener of the home page: trailers of the given films play
// one after another behind the title of the current film.
export function HeroVideo({ movies }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const [inView, setInView] = useState(true)
  const [muted, setMuted] = useState(true)
  const [playingKey, setPlayingKey] = useState<string>()
  const [reducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const movie = movies[index % movies.length]
  const { videoKey, skipVideo } = useMovieVideo(movie.id, 'trailer')
  // No video for people who asked for less motion, or once scrolled past.
  const activeKey = !reducedMotion && inView ? videoKey : undefined
  const isPlaying = activeKey !== undefined && playingKey === activeKey
  const movieCount = movies.length
  // Remembering which film was expanded collapses the text on the next one.
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const isExpanded = expandedId === movie.id

  useEffect(() => {
    const section = sectionRef.current

    if (!section) {
      return
    }

    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    )

    observer.observe(section)

    // The hero is at least HERO_HEIGHT tall but grows when its text needs
    // more room; the video is sized from the real height so it still
    // covers it.
    const resizeObserver = new ResizeObserver(([entry]) => {
      section.style.setProperty('--hero-h', `${entry.contentRect.height}px`)
    })

    resizeObserver.observe(section)

    return () => {
      observer.disconnect()
      resizeObserver.disconnect()
    }
  }, [])

  useEffect(() => {
    // Do not switch films under someone reading the full description.
    if (reducedMotion || !inView || movieCount < 2 || isExpanded) {
      return
    }

    const timerId = setTimeout(
      () => setIndex(current => (current + 1) % movieCount),
      isPlaying ? VIDEO_SLIDE_MS : IMAGE_SLIDE_MS,
    )

    return () => clearTimeout(timerId)
  }, [index, isPlaying, inView, reducedMotion, movieCount, isExpanded])

  return (
    <section
      ref={sectionRef}
      // --bar is the height of the black letterbox bars. It is fixed rather
      // than derived from a strict 2.39:1 picture: on wide-but-short windows
      // that shape left too little picture for the text, and the layout
      // shifted from film to film. Phones get no bars at all.
      className="relative flex flex-col overflow-hidden bg-black text-white [--bar:0px] sm:[--bar:clamp(28px,7svh,64px)]"
      style={{ minHeight: HERO_HEIGHT }}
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
            start={10}
            onPlaying={() => setPlayingKey(activeKey)}
            onPaused={() => setPlayingKey(undefined)}
            onEnded={() => setIndex(current => (current + 1) % movieCount)}
            onError={skipVideo}
            className="h-full w-full"
          />
        </div>
      )}

      {/* The hero stays dark in both themes so the text is always readable. */}
      <div className="absolute inset-0 bg-linear-to-r from-black/85 via-black/40 to-transparent" />
      {/* Keeps the see-through header readable over bright scenes. */}
      <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-black/70 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-bg to-transparent" />

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-(--bar) origin-top animate-letterbox bg-black"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-(--bar) origin-bottom animate-letterbox bg-black"
      />

      {/*
        Everything sits inside the picture, anchored to its bottom edge, so
        a long title or description grows upwards and never runs onto the
        bars.
      */}
      <Container className="relative flex flex-1 flex-col justify-end pb-[calc(var(--bar)+2.5rem)] pt-[calc(var(--bar)+5rem)]">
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
        {/*
          Sized by both width and height, so on a wide but short window a
          long title stays on one or two lines instead of pushing the
          banner taller.
        */}
        <h1 className="mt-3 line-clamp-2 max-w-4xl font-display text-[clamp(2.75rem,min(8vw,11svh),6rem)] leading-[0.95] tracking-[0.03em]">
          {movie.title}
        </h1>
        <ExpandableText
          text={movie.overview}
          expanded={isExpanded}
          onToggle={() => setExpandedId(isExpanded ? null : movie.id)}
          className="mt-4 max-w-xl text-white/80"
        />

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link to={`/movie/${movie.id}`} className={buttonStyles('primary')}>
            View details
          </Link>
          <FavoriteButton movie={movie} withLabel />

          {isPlaying && (
            <button
              type="button"
              onClick={() => setMuted(current => !current)}
              aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-xl ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20"
            >
              <VolumeIcon muted={muted} />
            </button>
          )}
        </div>

        {movieCount > 1 && (
          // A reel of thin frames: one per film, the current one lit.
          <div className="mt-8 flex gap-1.5" role="group" aria-label="Featured films">
            {movies.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setIndex(itemIndex)}
                aria-label={item.title}
                aria-current={itemIndex === index}
                className="group/frame flex h-6 cursor-pointer items-center"
              >
                <span
                  className={`block h-0.5 transition-all duration-500 ${
                    itemIndex === index
                      ? 'w-12 bg-amber-400'
                      : 'w-6 bg-white/30 group-hover/frame:bg-white/70'
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </Container>
    </section>
  )
}
