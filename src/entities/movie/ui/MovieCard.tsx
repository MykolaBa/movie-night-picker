import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CARD_URL, POSTER_URL } from '@/entities/movie/api'
import type { MovieSummary } from '@/entities/movie/model'
import { FavoriteButton } from '@/features/watchlist/FavoriteButton'
import { MovieCardVideo } from '@/features/video/MovieCardVideo'
import { StarIcon } from '@/shared/ui/icons'
import { pad } from '@/shared/lib/format'

// Long enough that moving the mouse across the grid does not start previews.
const HOVER_DELAY = 150

interface Props {
  movie: MovieSummary
  // Position in the list, shown on the frame like a reel number.
  index?: number
}

// A cinemascope frame (2.39:1) with the credits underneath: title in the
// display face, year and rating as a timecode. On hover the frame turns
// into a clip from the film.
export function MovieCard({ movie, index }: Props) {
  const [isHovered, setIsHovered] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const year = movie.release_date ? movie.release_date.slice(0, 4) : null
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null
  // Films without a still fall back to the poster, cropped to the frame.
  const image = movie.backdrop_path
    ? CARD_URL + movie.backdrop_path
    : movie.poster_path && POSTER_URL + movie.poster_path

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const handleMouseEnter = () => {
    // Touch screens fire mouse events on tap; previews are for real hover.
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      timerRef.current = setTimeout(() => setIsHovered(true), HOVER_DELAY)
    }
  }

  const handleMouseLeave = () => {
    clearTimeout(timerRef.current)
    setIsHovered(false)
  }

  return (
    <article
      className="group relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link to={`/movie/${movie.id}`} className="block rounded-xl">
        <div className="relative aspect-[2.39/1] overflow-hidden rounded-xl bg-raised ring-1 ring-line transition duration-300 group-hover:ring-accent">
          {image && (
            <img
              src={image}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          )}

          {isHovered && <MovieCardVideo movieId={movie.id} />}

          {index !== undefined && (
            // On the image, so its colours do not follow the theme.
            <span className="absolute left-3 top-3 rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-xs text-gold ring-1 ring-white/20 backdrop-blur-md">
              {pad(index + 1)}
            </span>
          )}
        </div>

        <div className="flex items-baseline justify-between gap-3 px-1 pt-3">
          <h3
            className="min-w-0 truncate font-display text-2xl leading-none tracking-[0.03em] transition-colors group-hover:text-accent"
            title={movie.title}
          >
            {movie.title}
          </h3>

          <p className="flex shrink-0 items-center gap-2 font-mono text-xs text-muted">
            {year}
            {rating && (
              <>
                <span aria-hidden="true">—</span>
                <span className="flex items-center gap-1 text-ink">
                  <StarIcon className="text-accent" />
                  {rating}
                </span>
              </>
            )}
          </p>
        </div>
      </Link>

      <FavoriteButton movie={movie} className="absolute right-2 top-2" />
    </article>
  )
}

export function MovieCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[2.39/1] rounded-xl bg-raised" />
      <div className="flex justify-between gap-3 px-1 pt-3">
        <div className="h-5 w-1/2 rounded bg-raised" />
        <div className="h-4 w-20 rounded bg-raised" />
      </div>
    </div>
  )
}
