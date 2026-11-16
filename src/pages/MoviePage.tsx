import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  BACKDROP_URL,
  getMovie,
  NotFoundError,
  POSTER_URL,
  PROFILE_URL,
  shouldRetry,
} from '../api/tmdb'
import { ErrorMessage } from '../components/ErrorMessage'
import { FavoriteButton } from '../components/FavoriteButton'
import { Button } from '../components/ui/Button'
import { buttonStyles } from '../components/ui/buttonStyles'
import { Chip } from '../components/ui/Chip'
import { Container } from '../components/ui/Container'
import { EmptyState } from '../components/ui/EmptyState'
import { ArrowLeftIcon, StarIcon } from '../components/ui/icons'

const CAST_LIMIT = 12

function formatRuntime(minutes: number | null) {
  if (!minutes) {
    return null
  }

  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  return hours ? `${hours}h ${rest}m` : `${rest}m`
}

export function MoviePage() {
  const { movieId = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const { data: movie, error, isPending, refetch } = useQuery({
    queryKey: ['movie', movieId],
    queryFn: ({ signal }) => getMovie(movieId, signal),
    staleTime: 5 * 60 * 1000,
    retry: shouldRetry,
  })

  // A page opened directly has no history entry to go back to.
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1))

  const backButton = (
    <Button variant="secondary" size="sm" onClick={goBack}>
      <ArrowLeftIcon />
      Back
    </Button>
  )

  if (isPending) {
    return (
      <Container className="py-8">
        {backButton}
        <div
          className="mt-8 flex animate-pulse flex-col gap-8 md:flex-row md:items-end"
          aria-busy="true"
        >
          <div className="aspect-[2/3] w-48 rounded-2xl bg-raised md:w-64" />
          <div className="flex-1 space-y-4">
            <div className="h-14 w-2/3 rounded bg-raised" />
            <div className="h-9 w-1/2 rounded bg-raised" />
            <div className="h-11 w-56 rounded-full bg-raised" />
          </div>
        </div>
      </Container>
    )
  }

  if (error instanceof NotFoundError) {
    return (
      <EmptyState
        title="Movie not found"
        text="It may have been removed, or the link is wrong."
      >
        <Link to="/" className={buttonStyles('primary')}>
          Browse movies
        </Link>
      </EmptyState>
    )
  }

  if (error) {
    return (
      <Container className="space-y-8 py-8">
        {backButton}
        <ErrorMessage error={error} onRetry={() => refetch()} />
      </Container>
    )
  }

  const year = movie.release_date ? movie.release_date.slice(0, 4) : null
  const runtime = formatRuntime(movie.runtime)
  const cast = movie.credits.cast.slice(0, CAST_LIMIT)
  const trailer =
    movie.videos.results.find(
      video => video.site === 'YouTube' && video.type === 'Trailer',
    ) ?? movie.videos.results.find(video => video.site === 'YouTube')

  return (
    <article>
      {/*
        Follows the reader down the page, just below the header. It has no
        height of its own, so it floats over the content instead of pushing
        it down, and only the button itself catches clicks.
      */}
      <div className="pointer-events-none sticky top-20 z-30 h-0">
        <Container>
          <div className="pointer-events-auto inline-block rounded-full shadow-lg">
            {backButton}
          </div>
        </Container>
      </div>

      <div className="relative overflow-hidden">
        {movie.backdrop_path && (
          <img
            src={BACKDROP_URL + movie.backdrop_path}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-bg via-bg/85 to-bg/40" />

        <Container className="relative pb-10 pt-20">
          <div className="flex flex-col gap-8 md:flex-row md:items-end">
            <div className="w-48 shrink-0 md:w-64">
              {movie.poster_path ? (
                <img
                  src={POSTER_URL + movie.poster_path}
                  alt={`${movie.title} poster`}
                  className="w-full rounded-2xl shadow-2xl ring-1 ring-line"
                />
              ) : (
                <div className="flex aspect-[2/3] items-center justify-center rounded-2xl bg-raised text-muted ring-1 ring-line">
                  No poster
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              {movie.tagline && (
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
                  {movie.tagline}
                </p>
              )}

              <h1 className="mt-2 font-display text-5xl leading-none tracking-wide sm:text-7xl">
                {movie.title}
              </h1>

              <div className="mt-5 flex flex-wrap gap-2">
                {movie.vote_average > 0 && (
                  <Chip>
                    <StarIcon className="mr-1 text-accent" />
                    {movie.vote_average.toFixed(1)}
                  </Chip>
                )}
                {year && <Chip>{year}</Chip>}
                {runtime && <Chip>{runtime}</Chip>}
                {movie.genres.map(genre => (
                  <Chip key={genre.id}>{genre.name}</Chip>
                ))}
              </div>

              <div className="mt-6">
                <FavoriteButton movie={movie} withLabel />
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container className="space-y-12 pb-16 pt-4">
        <section className="max-w-3xl">
          <h2 className="font-display text-3xl tracking-wide">Overview</h2>
          <p className="mt-3 text-lg leading-relaxed text-ink/85">
            {movie.overview || 'No overview available.'}
          </p>
        </section>

        {cast.length > 0 && (
          <section>
            <h2 className="font-display text-3xl tracking-wide">Cast</h2>
            <ul className="scrollbar-none -mx-4 mt-4 flex gap-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6">
              {cast.map(person => (
                <li key={person.id} className="w-28 shrink-0 text-sm sm:w-32">
                  {person.profile_path ? (
                    <img
                      src={PROFILE_URL + person.profile_path}
                      alt={person.name}
                      loading="lazy"
                      className="mb-2 aspect-[2/3] w-full rounded-xl object-cover ring-1 ring-line"
                    />
                  ) : (
                    <div className="mb-2 flex aspect-[2/3] items-center justify-center rounded-xl bg-raised text-muted ring-1 ring-line">
                      No photo
                    </div>
                  )}
                  <p className="font-semibold">{person.name}</p>
                  <p className="text-muted">{person.character}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {trailer && (
          <section>
            <h2 className="font-display text-3xl tracking-wide">Trailer</h2>
            <div className="mt-4 aspect-video max-w-4xl overflow-hidden rounded-2xl ring-1 ring-line">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${trailer.key}`}
                title={trailer.name}
                loading="lazy"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </section>
        )}
      </Container>
    </article>
  )
}
