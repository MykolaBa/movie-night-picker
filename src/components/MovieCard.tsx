import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { POSTER_URL } from '../api/tmdb'
import type { MovieSummary } from '../store/favorites'
import { FavoriteButton } from './FavoriteButton'
import { MovieCardVideo } from './MovieCardVideo'
import { StarIcon } from './ui/icons'

// Long enough that moving the mouse across the grid does not start videos.
const VIDEO_DELAY = 350

interface Props {
  movie: MovieSummary
}

export function MovieCard({ movie }: Props) {
  const [showVideo, setShowVideo] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const year = movie.release_date ? movie.release_date.slice(0, 4) : '—'
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const handleMouseEnter = () => {
    // Touch screens fire mouse events on tap; the video is for real hover.
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      timerRef.current = setTimeout(() => setShowVideo(true), VIDEO_DELAY)
    }
  }

  const handleMouseLeave = () => {
    clearTimeout(timerRef.current)
    setShowVideo(false)
  }

  return (
    <article
      className="group relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link to={`/movie/${movie.id}`} className="block rounded-2xl">
        <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-raised shadow-lg ring-1 ring-line transition duration-300 group-hover:shadow-2xl group-hover:ring-accent">
          {movie.poster_path ? (
            <img
              src={POSTER_URL + movie.poster_path}
              alt={`${movie.title} poster`}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-4 text-center font-display text-2xl tracking-wide text-muted">
              {movie.title}
            </div>
          )}

          {showVideo && <MovieCardVideo movieId={movie.id} />}

          {rating && (
            <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs font-semibold text-white backdrop-blur">
              <StarIcon className="text-amber-400" />
              {rating}
            </span>
          )}
        </div>

        <div className="px-1 pt-3">
          <h3 className="truncate font-semibold" title={movie.title}>
            {movie.title}
          </h3>
          <p className="text-sm text-muted">{year}</p>
        </div>
      </Link>

      <FavoriteButton movie={movie} className="absolute right-2 top-2" />
    </article>
  )
}

export function MovieCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[2/3] rounded-2xl bg-raised" />
      <div className="space-y-2 px-1 pt-3">
        <div className="h-4 w-3/4 rounded bg-raised" />
        <div className="h-3 w-1/4 rounded bg-raised" />
      </div>
    </div>
  )
}
