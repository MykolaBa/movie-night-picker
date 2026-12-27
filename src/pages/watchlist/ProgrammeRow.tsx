import { Link } from 'react-router-dom'
import { getMovieImage } from '@/entities/movie/model'
import type { MovieDetails, MovieSummary } from '@/entities/movie/model'
import { MovieMeta } from '@/entities/movie/ui/MovieMeta'
import { MovieCardVideo } from '@/features/video/MovieCardVideo'
import { WatchStatusLine } from '@/features/where-to-watch/WatchStatusLine'
import { useHoverIntent } from '@/shared/hooks/useHoverIntent'
import { cn } from '@/shared/lib/cn'
import { formatRuntime, formatYear, pad } from '@/shared/lib/format'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { BookmarkIcon } from '@/shared/ui/icons'
import { useText } from '@/shared/i18n'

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
  const text = useText()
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
          <span className="w-6 shrink-0 font-mono text-sm text-accent max-sm:hidden">
            {pad(number)}
          </span>

          <div className="min-w-0 flex-1">
            <Link
              to={`/movie/${movie.id}`}
              onFocus={onFocus}
              className="group/row flex items-center gap-4 rounded-lg sm:gap-6"
            >
              <div className="relative aspect-[2.39/1] w-20 shrink-0 overflow-hidden rounded-lg bg-surface ring-1 ring-line transition group-hover/row:ring-accent sm:w-56">
                {image && (
                  <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
                )}
                {preview.isActive && <MovieCardVideo movieId={movie.id} />}
              </div>

              <div className="min-w-0">
                {/* Two lines on phones, where one would cut most names short. */}
                <p className="type-film line-clamp-2 wrap-break-word transition-colors sm:line-clamp-1 group-hover/row:text-accent sm:text-4xl/[1.2]">
                  {movie.title}
                </p>
                <MovieMeta
                  className="mt-1"
                  facts={[
                    formatYear(movie.releaseDate),
                    formatRuntime(details?.runtime),
                    // Left out on phones, where it would wrap the row.
                    { text: genres || null, wide: true },
                  ]}
                  rating={movie.rating}
                />
              </div>
            </Link>
            {/* Under the title: past the still and the gap. */}
            <div className="pl-23 sm:pl-61">
              <WatchStatusLine movie={movie} />
            </div>
          </div>

          <button
            type="button"
            data-remove
            onClick={onRemove}
            onFocus={onFocus}
            aria-label={text.watchlist.removeFilm(movie.title)}
            title={text.watchlist.remove}
            className={buttonStyles({ variant: 'frosted', size: 'icon' })}
          >
            <BookmarkIcon filled />
          </button>
        </div>
      </div>
    </div>
  )
}
