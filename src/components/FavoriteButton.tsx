import type { Movie } from '../api/tmdb'
import { toggleFavorite, useIsFavorite } from '../store/favorites'

interface Props {
  movie: Movie
  withLabel?: boolean
  className?: string
}

export function FavoriteButton({ movie, withLabel = false, className = '' }: Props) {
  const isFavorite = useIsFavorite(movie.id)
  const label = isFavorite ? 'Remove from watchlist' : 'Add to watchlist'

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(movie)}
      aria-pressed={isFavorite}
      aria-label={withLabel ? undefined : label}
      title={withLabel ? undefined : label}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition ${
        withLabel
          ? 'rounded-lg px-4 py-2 ring-1 ring-slate-600 hover:ring-amber-400'
          : 'h-9 w-9 rounded-full bg-slate-950/80 hover:bg-slate-950'
      } ${isFavorite ? 'text-amber-400' : 'text-slate-200'} ${className}`}
    >
      <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
      {withLabel && label}
    </button>
  )
}
