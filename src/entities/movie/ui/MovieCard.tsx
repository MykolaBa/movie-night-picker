import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { getMovieImage } from '@/entities/movie/model'
import type { MovieSummary } from '@/entities/movie/model'
import { useHoverIntent } from '@/shared/hooks/useHoverIntent'
import { formatYear, pad } from '@/shared/lib/format'
import { MovieMeta } from './MovieMeta'

interface Props {
  movie: MovieSummary
  // Position in the list, shown on the frame like a reel number.
  index?: number
  // A button for the top-right corner, such as "save to watchlist".
  action?: ReactNode
  // A line under the credits, such as where the film can be watched.
  footer?: ReactNode
  // Drawn over the still while the mouse rests on the card (a clip).
  renderPreview?: () => ReactNode
  // Leaves the still out for now, so it does not compete with a more
  // important picture that is still loading.
  holdImage?: boolean
}

// A cinemascope frame (2.39:1) with the credits underneath: title in the
// display face, year and rating as a timecode.
//
// The card knows only about the film. What it can do (saving, previews)
// comes in through `action`, `footer` and `renderPreview`, so the movie entity
// does not depend on the features built on top of it.
export function MovieCard({ movie, index, action, footer, renderPreview, holdImage = false }: Props) {
  const preview = useHoverIntent()
  const image = getMovieImage(movie)

  return (
    <article className="group relative" {...preview.handlers}>
      <Link to={`/movie/${movie.id}`} className="block rounded-xl">
        <div className="relative aspect-[2.39/1] overflow-hidden rounded-xl bg-raised ring-1 ring-line transition duration-300 group-hover:ring-accent">
          {image && !holdImage && (
            <img
              src={image}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          )}

          {preview.isActive && renderPreview?.()}

          {index !== undefined && (
            // On the image, so its colours do not follow the theme.
            <span className="absolute left-3 top-3 rounded-md bg-black/60 px-1.5 py-0.5 font-mono text-xs text-gold ring-1 ring-white/20 backdrop-blur-md">
              {pad(index + 1)}
            </span>
          )}
        </div>

        <div className="flex items-baseline justify-between gap-3 px-1 pt-2.5">
          <h3
            className="min-w-0 truncate type-film transition-colors group-hover:text-accent"
            title={movie.title}
          >
            {movie.title}
          </h3>

          <MovieMeta
            className="shrink-0"
            wrap={false}
            facts={[formatYear(movie.releaseDate)]}
            rating={movie.rating}
          />
        </div>
      </Link>

      {footer}

      {action && <div className="absolute right-2 top-2">{action}</div>}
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
