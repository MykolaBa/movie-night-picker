import type { MovieSummary } from '@/entities/movie/model'
import { toggleFavorite, useIsFavorite } from '@/features/watchlist/store'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import type { ButtonSize, ButtonVariant } from '@/shared/ui/buttonStyles'
import { BookmarkIcon } from '@/shared/ui/icons'
import { useText } from '@/shared/i18n'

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
  const text = useText()
  const isFavorite = useIsFavorite(movie.id)
  const label = isFavorite ? text.watchlist.remove : text.watchlist.add
  // Glass sits over a picture, where gold reads better than the theme accent.
  const look = variant ?? (withLabel ? 'secondary' : 'tinted')
  const savedColour = look === 'secondary' ? 'text-accent' : 'text-gold'

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(movie)}
      aria-pressed={isFavorite}
      aria-label={withLabel ? undefined : label}
      title={withLabel ? undefined : label}
      className={buttonStyles({
        variant: look,
        size: size ?? (withLabel ? 'md' : 'icon-sm'),
        className,
      })}
    >
      <BookmarkIcon
        filled={isFavorite}
        // On the icon, not the button, so it never clashes with the
        // variant's text colour.
        className={isFavorite ? savedColour : undefined}
      />
      {withLabel && label}
    </button>
  )
}
