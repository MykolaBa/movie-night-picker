import { toggleFavorite, useIsFavorite } from '../store/favorites'
import type { MovieSummary } from '../store/favorites'
import { buttonStyles } from './ui/buttonStyles'
import { BookmarkIcon } from './ui/icons'

interface Props {
  movie: MovieSummary
  withLabel?: boolean
  className?: string
}

export function FavoriteButton({ movie, withLabel = false, className = '' }: Props) {
  const isFavorite = useIsFavorite(movie.id)
  const label = isFavorite ? 'Remove from watchlist' : 'Add to watchlist'

  if (withLabel) {
    return (
      <button
        type="button"
        onClick={() => toggleFavorite(movie)}
        aria-pressed={isFavorite}
        className={buttonStyles('secondary', 'md', className)}
      >
        <BookmarkIcon filled={isFavorite} className={isFavorite ? 'text-accent' : ''} />
        {label}
      </button>
    )
  }

  // Sits on top of a poster, so its colors do not follow the theme.
  return (
    <button
      type="button"
      onClick={() => toggleFavorite(movie)}
      aria-pressed={isFavorite}
      aria-label={label}
      title={label}
      className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/60 text-lg backdrop-blur transition hover:scale-110 hover:bg-black/80 ${
        isFavorite ? 'text-amber-400' : 'text-white'
      } ${className}`}
    >
      <BookmarkIcon filled={isFavorite} />
    </button>
  )
}
