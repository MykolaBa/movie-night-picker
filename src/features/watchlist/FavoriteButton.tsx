import { toggleFavorite, useIsFavorite } from '@/features/watchlist/store'
import type { MovieSummary } from '@/features/watchlist/store'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { BookmarkIcon } from '@/shared/ui/icons'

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
      className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-lg ring-1 ring-white/20 backdrop-blur-md transition hover:bg-white/20 ${
        isFavorite ? 'text-amber-400' : 'text-white'
      } ${className}`}
    >
      <BookmarkIcon filled={isFavorite} />
    </button>
  )
}
