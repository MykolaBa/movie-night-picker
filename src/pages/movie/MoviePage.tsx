import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { movieQueries } from '@/entities/movie/queries'
import { TrailerPlayer } from '@/features/video/TrailerPlayer'
import { pickVideoKeys } from '@/features/video/pickVideoKeys'
import { WhereToWatch } from '@/features/where-to-watch/WhereToWatch'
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
import { getLanguage, useText } from '@/shared/i18n'

const CAST_LIMIT = 12
const TRAILER_ID = 'trailer'
const WATCH_ID = 'watch'

export function MoviePage() {
  const text = useText()
  const { movieId = '' } = useParams()
  const { data: movie, error, isPending, refetch } = useQuery({
    ...movieQueries.detail(movieId),
    // The same film stays on screen while it loads in another language.
    placeholderData: previous =>
      previous?.id === Number(movieId) ? previous : undefined,
  })
  const title = movie?.title ?? null

  usePageTitle(error instanceof NotFoundError ? text.movie.notFound : title)

  // On this page the header shows the film's name instead of the site's.
  useEffect(() => {
    setHeaderTitle(title)

    return () => setHeaderTitle(null)
  }, [title])

  // A link may lead straight to where the film can be watched. The section is
  // there only once the film has loaded, so the browser cannot do it itself.
  const { hash } = useLocation()
  const isLoaded = Boolean(movie)

  useEffect(() => {
    if (isLoaded && hash === `#${WATCH_ID}`) {
      document.getElementById(WATCH_ID)?.scrollIntoView()
    }
  }, [isLoaded, hash, movieId])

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
        title={text.movie.notFound}
        text={text.movie.notFoundText}
      >
        <Link to="/" className={buttonStyles()}>
          {text.errors.browse}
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
  const trailerKey = pickVideoKeys(movie.videos, 'trailer', getLanguage())[0]
  const trailer = movie.videos.find(video => video.key === trailerKey)
  const rating = formatRating(movie.rating)

  return (
    <article>
      <MovieHero movie={movie} trailerId={trailer && TRAILER_ID} />

      <Container className="space-y-20 py-16">
        <section className="grid gap-12 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            <SectionHeading eyebrow={text.movie.storyEyebrow} title={text.movie.story} />
            <p className="type-prose text-ink/85">
              {movie.overview || text.movie.noOverview}
            </p>
          </div>

          <CreditsList
            className="h-fit border-t border-line pt-6 md:mt-[4.75rem]"
            items={[
              [text.movie.credits.director, directors.join(', ')],
              [text.movie.credits.starring, cast.slice(0, 3).map(person => person.name).join(', ')],
              [text.movie.credits.released, formatDate(movie.releaseDate)],
              [text.movie.credits.runtime, formatRuntime(movie.runtime)],
              [text.movie.credits.genres, movie.genres.map(genre => genre.name).join(', ')],
              [text.movie.credits.rating, rating && `${rating} / 10`],
            ]}
          />
        </section>

        <div id={WATCH_ID} className="scroll-mt-24">
          <WhereToWatch movieId={movie.id} title={movie.title} />
        </div>

        {cast.length > 0 && (
          <section>
            <SectionHeading eyebrow={text.movie.castEyebrow} title={text.movie.cast} />
            <CastStrip cast={cast} />
          </section>
        )}

        {trailer && (
          // scroll-mt keeps the heading clear of the header when the
          // "Watch trailer" button scrolls here.
          <section id={TRAILER_ID} className="scroll-mt-24">
            <SectionHeading eyebrow={text.movie.trailerEyebrow} title={text.movie.trailer} />
            <div className="max-w-5xl">
              <TrailerPlayer videoKey={trailer.key} name={trailer.name} />
            </div>
          </section>
        )}
      </Container>
    </article>
  )
}
