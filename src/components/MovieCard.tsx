import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CARD_URL, POSTER_URL } from '../api/tmdb'
import type { MovieSummary } from '../store/favorites'
import { FavoriteButton } from './FavoriteButton'
import { MovieCardStills } from './MovieCardStills'
import { MovieCardVideo } from './MovieCardVideo'
import { StarIcon } from './ui/icons'

// Long enough that moving the mouse across the grid does not start previews.
const HOVER_DELAY = 150

interface Props {
  movie: MovieSummary
}

// A landscape card: a still from the film with the title over it. On hover
// it comes alive: more stills right away, then a clip once that is ready.
export function MovieCard({ movie }: Props) {
  const [isHovered, setIsHovered] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const year = movie.release_date ? movie.release_date.slice(0, 4) : null
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null
  // Films without a still fall back to the poster, cropped to the card.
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
      <Link
        to={`/movie/${movie.id}`}
        className="relative block aspect-video overflow-hidden rounded-2xl bg-raised shadow-lg ring-1 ring-line transition duration-300 group-hover:shadow-2xl group-hover:ring-2 group-hover:ring-accent"
      >
        {image && (
          <img
            src={image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        )}

        {isHovered && (
          <>
            <MovieCardStills
              movieId={movie.id}
              currentPath={movie.backdrop_path}
            />
            <MovieCardVideo movieId={movie.id} />
          </>
        )}

        {/* Always dark, like the hero: the text sits on an image. */}
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 via-black/55 to-transparent px-4 pb-3 pt-14 text-white">
          <h3
            className="truncate font-display text-2xl leading-none tracking-wide"
            title={movie.title}
          >
            {movie.title}
          </h3>

          <p className="mt-1.5 flex items-center gap-2 text-sm text-white/75">
            {rating && (
              <span className="flex items-center gap-1 font-semibold text-white">
                <StarIcon className="text-amber-400" />
                {rating}
              </span>
            )}
            {year}
          </p>
        </div>
      </Link>

      <FavoriteButton movie={movie} className="absolute right-3 top-3" />
    </article>
  )
}

export function MovieCardSkeleton() {
  return <div className="aspect-video animate-pulse rounded-2xl bg-raised" />
}
