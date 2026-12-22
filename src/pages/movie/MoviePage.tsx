import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { movieQueries } from '@/entities/movie/queries'
import { TrailerPlayer } from '@/features/video/TrailerPlayer'
import { pickVideoKeys } from '@/features/video/pickVideoKeys'
import { NotFoundError } from '@/shared/api/tmdb'
import { usePageTitle } from '@/shared/hooks/usePageTitle'
import { formatDate, formatRating, formatRuntime } from '@/shared/lib/format'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { Container } from '@/shared/ui/Container'
import { CreditsList } from '@/shared/ui/CreditsList'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { setHeaderTitle } from '@/widgets/layout/headerTitle'
import { CastStrip } from './CastStrip'
import { MOVIE_HERO_HEIGHT, MovieHero } from './MovieHero'

const CAST_LIMIT = 12
const TRAILER_ID = 'trailer'

export function MoviePage() {
  const { movieId = '' } = useParams()
  const { data: movie, error, isPending, refetch } = useQuery(
    movieQueries.detail(movieId),
  )
  const title = movie?.title ?? null

  usePageTitle(error instanceof NotFoundError ? 'Movie not found' : title)

  // On this page the header shows the film's name instead of the site's.
  useEffect(() => {
    setHeaderTitle(title)

    return () => setHeaderTitle(null)
  }, [title])

  if (isPending) {
    return (
      <div
        aria-busy="true"
        className="animate-pulse bg-neutral-900"
        style={{ height: MOVIE_HERO_HEIGHT }}
      />
    )
  }

  if (error instanceof NotFoundError) {
    return (
      <EmptyState
        title="Movie not found"
        text="It may have been removed, or the link is wrong."
      >
        <Link to="/" className={buttonStyles()}>
          Browse movies
        </Link>
      </EmptyState>
    )
  }

  if (error) {
    return (
      <Container className="pb-10 pt-28">
        <ErrorMessage error={error} onRetry={() => refetch()} />
      </Container>
    )
  }

  const cast = movie.cast.slice(0, CAST_LIMIT)
  const directors = movie.crew
    .filter(person => person.job === 'Director')
    .map(person => person.name)
  const trailerKey = pickVideoKeys(movie.videos, 'trailer')[0]
  const trailer = movie.videos.find(video => video.key === trailerKey)
  const rating = formatRating(movie.rating)

  return (
    <article>
      <MovieHero movie={movie} trailerId={trailer && TRAILER_ID} />

      <Container className="space-y-20 py-16">
        <section className="grid gap-12 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            <SectionHeading eyebrow="Reel 01 — Synopsis" title="The story" />
            <p className="type-prose text-ink/85">
              {movie.overview || 'No overview available.'}
            </p>
          </div>

          <CreditsList
            className="h-fit border-t border-line pt-6 md:mt-[4.75rem]"
            items={[
              ['Directed by', directors.join(', ')],
              ['Starring', cast.slice(0, 3).map(person => person.name).join(', ')],
              ['Released', formatDate(movie.releaseDate)],
              ['Running time', formatRuntime(movie.runtime)],
              ['Genres', movie.genres.map(genre => genre.name).join(', ')],
              ['Rating', rating && `${rating} / 10`],
            ]}
          />
        </section>

        {cast.length > 0 && (
          <section>
            <SectionHeading eyebrow="Reel 02 — Cast" title="In front of the camera" />
            <CastStrip cast={cast} />
          </section>
        )}

        {trailer && (
          // scroll-mt keeps the heading clear of the header when the
          // "Watch trailer" button scrolls here.
          <section id={TRAILER_ID} className="scroll-mt-24">
            <SectionHeading eyebrow="Reel 03 — Trailer" title="Now playing" />
            <div className="max-w-5xl">
              <TrailerPlayer videoKey={trailer.key} name={trailer.name} />
            </div>
          </section>
        )}
      </Container>
    </article>
  )
}
