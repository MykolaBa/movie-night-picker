import { Link } from 'react-router-dom'
import { BACKDROP_URL } from '../api/tmdb'
import type { MovieSummary } from '../store/favorites'
import { FavoriteButton } from './FavoriteButton'
import { buttonStyles } from './ui/buttonStyles'
import { Container } from './ui/Container'

interface Props {
  movie: MovieSummary
}

export function Hero({ movie }: Props) {
  return (
    <section className="relative overflow-hidden">
      {movie.backdrop_path && (
        <img
          src={BACKDROP_URL + movie.backdrop_path}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
      )}
      {/* Fade the image into the page so text stays readable in both themes. */}
      <div className="absolute inset-0 bg-linear-to-t from-bg via-bg/70 to-bg/20" />
      <div className="absolute inset-0 bg-linear-to-r from-bg/90 via-bg/40 to-transparent" />

      <Container className="relative flex min-h-[26rem] flex-col justify-end pb-10 pt-24 sm:min-h-[32rem]">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
          Trending tonight
        </p>
        <h1 className="mt-2 max-w-3xl font-display text-5xl leading-none tracking-wide sm:text-7xl">
          {movie.title}
        </h1>
        <p className="mt-4 line-clamp-3 max-w-xl text-ink/80">{movie.overview}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={`/movie/${movie.id}`} className={buttonStyles('primary')}>
            View details
          </Link>
          <FavoriteButton movie={movie} withLabel />
        </div>
      </Container>
    </section>
  )
}
