import type { MovieDetails } from '@/entities/movie/model'
import { MovieMeta } from '@/entities/movie/ui/MovieMeta'
import { FavoriteButton } from '@/features/watchlist/FavoriteButton'
import { IMAGE_URL } from '@/shared/api/tmdb'
import { formatRuntime, formatYear } from '@/shared/lib/format'
import { getScrollBehavior } from '@/shared/lib/scrollBehavior'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { PlayIcon } from '@/shared/ui/icons'
import { HeroText, LetterboxHero } from '@/shared/ui/LetterboxHero'
import { useText } from '@/shared/i18n'

export const MOVIE_HERO_HEIGHT = 'max(78svh, 30rem)'

interface Props {
  movie: MovieDetails
  // Id of the trailer section, when the film has one.
  trailerId?: string
}

export function MovieHero({ movie, trailerId }: Props) {
  const text = useText()
  return (
    <LetterboxHero
      height={MOVIE_HERO_HEIGHT}
      image={movie.backdropPath && IMAGE_URL.backdrop + movie.backdropPath}
      preview={movie.backdropPath && IMAGE_URL.preview + movie.backdropPath}
      layout="row"
    >
      <div className="hidden w-40 shrink-0 sm:block md:w-48 lg:w-56">
        {movie.posterPath ? (
          <img
            src={IMAGE_URL.poster + movie.posterPath}
            alt={text.movie.poster(movie.title)}
            className="w-full rounded-xl shadow-2xl ring-1 ring-white/15"
          />
        ) : (
          <div className="flex aspect-[2/3] items-center justify-center rounded-xl bg-white/5 font-mono text-xs text-white/70 ring-1 ring-white/15">
            {text.movie.noPoster}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <HeroText>
          <MovieMeta
            variant="eyebrow"
            onImage
            label={text.movie.feature}
            facts={[formatYear(movie.releaseDate), formatRuntime(movie.runtime)]}
            rating={movie.rating}
          />

          <h1 className="type-hero mt-1 line-clamp-3 max-w-4xl sm:line-clamp-2">
            {movie.title}
          </h1>

          {movie.tagline && (
            <p className="type-tagline mt-3 max-w-2xl text-white/90">
              {movie.tagline}
            </p>
          )}

          {movie.genres.length > 0 && (
            <p className="type-label mt-3 text-white/85">
              {movie.genres.map(genre => genre.name).join(' / ')}
            </p>
          )}
        </HeroText>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {trailerId && (
            <a
              href={`#${trailerId}`}
              onClick={event => {
                event.preventDefault()
                document
                  .getElementById(trailerId)
                  ?.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' })
              }}
              className={buttonStyles({ variant: 'cta', size: 'lg', icon: 'start', className: 'group/cta' })}
            >
              <PlayIcon className="transition-transform duration-300 group-hover/cta:scale-110" />
              {text.movie.watchTrailer}
            </a>
          )}

          <FavoriteButton movie={movie} withLabel variant="glass" size="lg" />
        </div>
      </div>
    </LetterboxHero>
  )
}
