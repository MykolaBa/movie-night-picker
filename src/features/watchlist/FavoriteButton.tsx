import type { MovieSummary } from '@/entities/movie/model'
import { toggleFavorite, useIsFavorite } from '@/features/watchlist/store'
import { cn } from '@/shared/lib/cn'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import type { ButtonSize, ButtonVariant } from '@/shared/ui/buttonStyles'
import { BookmarkIcon } from '@/shared/ui/icons'

interface Props {
  movie: MovieSummary
  // With a text label, or a round icon button for the corner of a card.
  withLabel?: boolean
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
}

export function FavoriteButton({
  movie,
  withLabel = false,
  variant,
  size,
  className,
}: Props) {
  const isFavorite = useIsFavorite(movie.id)
  const label = isFavorite ? 'Remove from watchlist' : 'Add to watchlist'
  // Glass sits over a picture, where gold reads better than the theme accent.
  const look = variant ?? (withLabel ? 'secondary' : 'glass')
  const savedColour = look === 'glass' ? 'text-gold' : 'text-accent'

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(movie)}
      aria-pressed={isFavorite}
      aria-label={withLabel ? undefined : label}
      title={withLabel ? undefined : label}
      className={buttonStyles(
        look,
        size ?? (withLabel ? 'md' : 'icon-sm'),
        cn(!withLabel && isFavorite && savedColour, className),
      )}
    >
      <BookmarkIcon
        filled={isFavorite}
        className={withLabel && isFavorite ? savedColour : undefined}
      />
      {withLabel && label}
    </button>
  )
}
