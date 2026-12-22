import { Link } from 'react-router-dom'
import type { MovieDetails } from '@/entities/movie/model'
import { MovieMeta } from '@/entities/movie/ui/MovieMeta'
import { FavoriteButton } from '@/features/watchlist/FavoriteButton'
import { IMAGE_URL } from '@/shared/api/tmdb'
import { useText } from '@/shared/i18n'
import { formatRuntime, formatYear } from '@/shared/lib/format'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { ShuffleIcon } from '@/shared/ui/icons'
import { HeroText, LetterboxHero } from '@/shared/ui/LetterboxHero'

export const SUGGESTION_HEIGHT = 'max(60svh, 33rem)'

interface Props {
  movie: MovieDetails
  // Another film is on its way.
  isLoading: boolean
  onNext: () => void
}

export function SuggestedFilm({ movie, isLoading, onNext }: Props) {
  const text = useText()

  return (
    <LetterboxHero
      height={SUGGESTION_HEIGHT}
      image={movie.backdropPath && IMAGE_URL.backdrop + movie.backdropPath}
      preview={movie.backdropPath && IMAGE_URL.preview + movie.backdropPath}
      imageKey={movie.id}
    >
      <HeroText>
        <MovieMeta
          variant="eyebrow"
          onImage
          label={text.picker.pick}
          facts={[
            formatYear(movie.releaseDate),
            formatRuntime(movie.runtime),
            { text: movie.genres.slice(0, 2).map(genre => genre.name).join(', '), wide: true },
          ]}
          rating={movie.rating}
        />
        <h1 className="type-hero mt-1 line-clamp-3 text-balance">{movie.title}</h1>
        {movie.overview && (
          <p className="mt-3 line-clamp-3 max-w-xl text-white/85">{movie.overview}</p>
        )}
      </HeroText>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <Link to={`/movie/${movie.id}`} className={buttonStyles({ variant: 'cta', size: 'lg' })}>
          {text.picker.watch}
        </Link>
        {/* Not `disabled` while loading: that would drop the keyboard focus. */}
        <button
          type="button"
          aria-disabled={isLoading}
          onClick={() => !isLoading && onNext()}
          className={buttonStyles({ variant: 'glass', size: 'lg', icon: 'start' })}
        >
          <ShuffleIcon className={isLoading ? 'animate-pulse' : undefined} />
          {text.mood.another}
        </button>
        <FavoriteButton movie={movie} size="icon-lg" />
      </div>
    </LetterboxHero>
  )
}
