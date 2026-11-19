import type { MovieDetails } from '@/entities/movie/model'
import { MovieMeta } from '@/entities/movie/ui/MovieMeta'
import { FavoriteButton } from '@/features/watchlist/FavoriteButton'
import { IMAGE_URL } from '@/shared/api/tmdb'
import { formatRuntime, formatYear } from '@/shared/lib/format'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { PlayIcon } from '@/shared/ui/icons'
import { LetterboxHero } from '@/shared/ui/LetterboxHero'

export const MOVIE_HERO_HEIGHT = 'max(78svh, 30rem)'

interface Props {
  movie: MovieDetails
  // Id of the trailer section, when the film has one.
  trailerId?: string
}

export function MovieHero({ movie, trailerId }: Props) {
  return (
    <LetterboxHero
      height={MOVIE_HERO_HEIGHT}
      image={movie.backdropPath && IMAGE_URL.backdrop + movie.backdropPath}
      className="flex-row items-end gap-8 lg:gap-12"
    >
      <div className="hidden w-48 shrink-0 md:block lg:w-56">
        {movie.posterPath ? (
          <img
            src={IMAGE_URL.poster + movie.posterPath}
            alt={`${movie.title} poster`}
            className="w-full rounded-xl shadow-2xl ring-1 ring-white/15"
          />
        ) : (
          <div className="flex aspect-[2/3] items-center justify-center rounded-xl bg-white/5 font-mono text-xs text-white/50 ring-1 ring-white/15">
            No poster
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <MovieMeta
          variant="eyebrow"
          onImage
          label="Feature presentation"
          facts={[formatYear(movie.releaseDate), formatRuntime(movie.runtime)]}
          rating={movie.rating}
        />

        <h1 className="mt-3 line-clamp-2 max-w-4xl font-display text-[clamp(2.75rem,min(7vw,10svh),6rem)] leading-[0.95] tracking-[0.03em]">
          {movie.title}
        </h1>

        {movie.tagline && (
          <p className="mt-3 max-w-2xl text-lg italic text-white/75">
            {movie.tagline}
          </p>
        )}

        {movie.genres.length > 0 && (
          <p className="mt-3 font-mono text-xs uppercase tracking-[0.18em] text-white/55">
            {movie.genres.map(genre => genre.name).join(' / ')}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {trailerId && (
            <a
              href={`#${trailerId}`}
              onClick={event => {
                event.preventDefault()
                document
                  .getElementById(trailerId)
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
              className={buttonStyles({ variant: 'cta', size: 'lg', icon: 'start', className: 'group/cta' })}
            >
              <PlayIcon className="transition-transform duration-300 group-hover/cta:scale-110" />
              Watch trailer
            </a>
          )}

          <FavoriteButton movie={movie} withLabel variant="glass" size="lg" />
        </div>
      </div>
    </LetterboxHero>
  )
}
