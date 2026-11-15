import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  BACKDROP_URL,
  getMovie,
  MissingApiKeyError,
  NotFoundError,
  POSTER_URL,
  PROFILE_URL,
} from '../api/tmdb'
import { ErrorMessage } from '../components/ErrorMessage'
import { FavoriteButton } from '../components/FavoriteButton'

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
    retry: (failureCount, err) =>
      !(err instanceof MissingApiKeyError) &&
      !(err instanceof NotFoundError) &&
      failureCount < 2,
  })

  // A page opened directly has no history entry to go back to.
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1))

  const backButton = (
    <button
      type="button"
      onClick={goBack}
      className="mb-6 font-semibold text-slate-300 hover:text-amber-400"
    >
      ← Back
    </button>
  )

  if (isPending) {
    return (
      <>
        {backButton}
        <div className="flex animate-pulse flex-col gap-8 md:flex-row" aria-busy="true">
          <div className="aspect-[2/3] w-full max-w-[280px] rounded-xl bg-slate-800" />
          <div className="flex-1 space-y-4">
            <div className="h-9 w-2/3 rounded bg-slate-800" />
            <div className="h-4 w-1/3 rounded bg-slate-800" />
            <div className="h-24 rounded bg-slate-800" />
          </div>
        </div>
      </>
    )
  }

  if (error instanceof NotFoundError) {
    return (
      <div className="py-16 text-center text-slate-400">
        <p className="mb-4">This movie could not be found.</p>
        <Link to="/" className="font-semibold text-amber-400 hover:underline">
          Browse movies
        </Link>
      </div>
    )
  }

  if (error) {
    return (
      <>
        {backButton}
        <ErrorMessage error={error} onRetry={() => refetch()} />
      </>
    )
  }

  const year = movie.release_date ? movie.release_date.slice(0, 4) : null
  const runtime = formatRuntime(movie.runtime)
  const cast = movie.credits.cast.slice(0, 8)
  const trailer =
    movie.videos.results.find(
      video => video.site === 'YouTube' && video.type === 'Trailer',
    ) ?? movie.videos.results.find(video => video.site === 'YouTube')
  const facts = [year, runtime, movie.genres.map(genre => genre.name).join(', ')]
    .filter(Boolean)
    .join(' • ')

  return (
    <article>
      {backButton}

      {movie.backdrop_path && (
        <img
          src={BACKDROP_URL + movie.backdrop_path}
          alt=""
          className="mb-8 hidden max-h-80 w-full rounded-xl object-cover opacity-60 md:block"
        />
      )}

      <div className="flex flex-col gap-8 md:flex-row">
        <div className="w-full max-w-[280px] shrink-0 self-center md:self-start">
          {movie.poster_path ? (
            <img
              src={POSTER_URL + movie.poster_path}
              alt={`${movie.title} poster`}
              className="w-full rounded-xl ring-1 ring-slate-800"
            />
          ) : (
            <div className="flex aspect-[2/3] items-center justify-center rounded-xl bg-slate-800 text-slate-500">
              No poster
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold">{movie.title}</h1>

          {movie.tagline && (
            <p className="mt-1 italic text-slate-400">{movie.tagline}</p>
          )}

          <p className="mt-3 text-slate-300">{facts}</p>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            {movie.vote_average > 0 && (
              <span className="rounded-lg bg-slate-900 px-3 py-2 font-semibold text-amber-400 ring-1 ring-slate-800">
                ★ {movie.vote_average.toFixed(1)}
              </span>
            )}
            <FavoriteButton movie={movie} withLabel />
          </div>

          <h2 className="mt-8 text-lg font-semibold">Overview</h2>
          <p className="mt-2 leading-relaxed text-slate-300">
            {movie.overview || 'No overview available.'}
          </p>
        </div>
      </div>

      {cast.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-semibold">Cast</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {cast.map(person => (
              <li key={person.id} className="text-sm">
                {person.profile_path ? (
                  <img
                    src={PROFILE_URL + person.profile_path}
                    alt={person.name}
                    loading="lazy"
                    className="mb-2 aspect-[2/3] w-full rounded-lg object-cover"
                  />
                ) : (
                  <div className="mb-2 flex aspect-[2/3] items-center justify-center rounded-lg bg-slate-800 text-slate-500">
                    No photo
                  </div>
                )}
                <p className="font-semibold">{person.name}</p>
                <p className="text-slate-400">{person.character}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {trailer && (
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-semibold">Trailer</h2>
          <div className="aspect-video overflow-hidden rounded-xl ring-1 ring-slate-800">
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
    </article>
  )
}
