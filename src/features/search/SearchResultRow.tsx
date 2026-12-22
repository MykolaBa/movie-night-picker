import { Link } from 'react-router-dom'
import type { Movie } from '@/entities/movie/model'
import { IMAGE_URL } from '@/shared/api/tmdb'
import { formatRating, formatYear } from '@/shared/lib/format'
import { StarIcon } from '@/shared/ui/icons'

interface Props {
  movie: Movie
  genreNames: Map<number, string>
  onFocus: () => void
}

export function SearchResultRow({ movie, genreNames, onFocus }: Props) {
  const rating = formatRating(movie.rating)
  const details = [
    formatYear(movie.releaseDate),
    ...movie.genreIds.slice(0, 2).map(id => genreNames.get(id)),
  ].filter(Boolean)

  return (
    <Link
      to={`/movie/${movie.id}`}
      onFocus={onFocus}
      className="relative flex items-center gap-4 rounded-xl p-2"
    >
      {movie.posterPath ? (
        <img
          src={IMAGE_URL.thumb + movie.posterPath}
          alt=""
          loading="lazy"
          className="aspect-[2/3] w-12 shrink-0 rounded object-cover"
        />
      ) : (
        <div className="aspect-[2/3] w-12 shrink-0 rounded bg-raised" />
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{movie.title}</p>
        <p className="truncate text-sm text-muted">{details.join(' · ')}</p>
      </div>

      {rating && (
        <span className="flex shrink-0 items-center gap-1 text-sm font-semibold tabular-nums">
          <StarIcon className="text-accent" />
          {rating}
        </span>
      )}
    </Link>
  )
}
