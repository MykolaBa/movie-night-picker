import { Link } from 'react-router-dom'
import { getMovieImage } from '@/entities/movie/model'
import type { MovieDetails, MovieSummary } from '@/entities/movie/model'
import { MovieMeta } from '@/entities/movie/ui/MovieMeta'
import { MovieCardVideo } from '@/features/video/MovieCardVideo'
import { useHoverIntent } from '@/shared/hooks/useHoverIntent'
import { cn } from '@/shared/lib/cn'
import { formatRuntime, formatYear, pad } from '@/shared/lib/format'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { BookmarkIcon } from '@/shared/ui/icons'

interface Props {
  movie: MovieSummary
  details: MovieDetails | undefined
  number: number
  // Being removed: the row folds away.
  leaving: boolean
  onRemove: () => void
  onFocus: () => void
}

// One line of the programme. The still turns into a clip on hover, like
// the cards on the home page.
export function ProgrammeRow({
  movie,
  details,
  number,
  leaving,
  onRemove,
  onFocus,
}: Props) {
  const preview = useHoverIntent()
  const image = getMovieImage(movie)
  const genres = details?.genres
    .slice(0, 2)
    .map(genre => genre.name)
    .join(' / ')

  return (
    // Collapses its own height when the film is removed, so the rows below
    // slide up instead of jumping.
    <div
      className={cn(
        'grid transition-[grid-template-rows,opacity,translate] duration-300 ease-out',
        leaving ? 'grid-rows-[0fr] -translate-x-4 opacity-0' : 'grid-rows-[1fr]',
      )}
    >
      <div className="overflow-hidden">
        <div
          className="flex items-center gap-4 border-b border-line p-3 sm:gap-6"
          {...preview.handlers}
        >
          <span className="w-6 shrink-0 font-mono text-sm text-accent">
            {pad(number)}
          </span>

          <Link
            to={`/movie/${movie.id}`}
            onFocus={onFocus}
            className="group/row flex min-w-0 flex-1 items-center gap-4 rounded-lg sm:gap-6"
          >
            <div className="relative aspect-[2.39/1] w-20 shrink-0 overflow-hidden rounded-lg bg-surface ring-1 ring-line transition group-hover/row:ring-accent sm:w-56">
              {image && (
                <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
              )}
              {preview.isActive && <MovieCardVideo movieId={movie.id} />}
            </div>

            <div className="min-w-0">
              <p className="truncate font-display text-2xl leading-none tracking-[0.03em] transition-colors group-hover/row:text-accent sm:text-4xl">
                {movie.title}
              </p>
              <MovieMeta
                className="mt-2"
                facts={[
                  formatYear(movie.release_date),
                  formatRuntime(details?.runtime),
                  // Left out on phones, where it would wrap the row.
                  { text: genres || null, wide: true },
                ]}
                rating={movie.vote_average}
              />
            </div>
          </Link>

          <button
            type="button"
            onClick={onRemove}
            onFocus={onFocus}
            aria-label={`Remove ${movie.title} from watchlist`}
            title="Remove from watchlist"
            className={buttonStyles(
              'secondary',
              'icon',
              'bg-raised/60 text-accent backdrop-blur-md hover:text-ink',
            )}
          >
            <BookmarkIcon filled />
          </button>
        </div>
      </div>
    </div>
  )
}
