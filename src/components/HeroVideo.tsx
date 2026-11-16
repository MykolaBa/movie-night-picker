import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BACKDROP_URL } from '../api/tmdb'
import { useMovieVideo } from '../hooks/useMovieVideo'
import type { MovieSummary } from '../store/favorites'
import { FavoriteButton } from './FavoriteButton'
import { buttonStyles } from './ui/buttonStyles'
import { Container } from './ui/Container'
import { ExpandableText } from './ui/ExpandableText'
import { VolumeIcon } from './ui/icons'
import { YouTubePlayer } from './YouTubePlayer'

// How long one film stays on screen once its video is playing.
const VIDEO_SLIDE_MS = 30_000
// …and when there is only a still image, or the video will not start.
const IMAGE_SLIDE_MS = 10_000

// A 16:9 box that always covers the hero, whatever the hero's own shape.
const COVER_WIDTH = 'max(100%, calc(85svh * 16 / 9), calc(32rem * 16 / 9))'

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

    return () => observer.disconnect()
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
      className="relative h-[85svh] min-h-[32rem] overflow-hidden bg-black text-white"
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

      <Container className="relative flex h-full flex-col justify-end pb-24">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">
          Trending tonight
        </p>
        <h1 className="mt-2 max-w-3xl font-display text-5xl leading-none tracking-wide sm:text-7xl lg:text-8xl">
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
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-xl ring-1 ring-white/30 backdrop-blur transition hover:bg-white/20"
            >
              <VolumeIcon muted={muted} />
            </button>
          )}
        </div>

        {movieCount > 1 && (
          <div className="mt-8 flex gap-2" role="group" aria-label="Featured films">
            {movies.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setIndex(itemIndex)}
                aria-label={item.title}
                aria-current={itemIndex === index}
                className={`h-1.5 cursor-pointer rounded-full transition-all ${
                  itemIndex === index
                    ? 'w-10 bg-amber-400'
                    : 'w-5 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        )}
      </Container>
    </section>
  )
}
