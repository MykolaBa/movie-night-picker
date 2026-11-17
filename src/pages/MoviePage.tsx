import { useQuery } from '@tanstack/react-query'
import { Fragment, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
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
import { TrailerPlayer } from '../components/TrailerPlayer'
import { buttonStyles } from '../components/ui/buttonStyles'
import { Container } from '../components/ui/Container'
import { EmptyState } from '../components/ui/EmptyState'
import { PlayIcon, StarIcon } from '../components/ui/icons'
import { SectionHeading } from '../components/ui/SectionHeading'
import { setHeaderTitle } from '../store/headerTitle'

const CAST_LIMIT = 12
const HERO_HEIGHT = 'max(78svh, 30rem)'

function formatRuntime(minutes: number | null) {
  if (!minutes) {
    return null
  }

  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  return hours ? `${hours}h ${rest}m` : `${rest}m`
}

function formatDate(date: string) {
  if (!date) {
    return null
  }

  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// Same frame as the home banner: black letterbox bars the height of the
// header, and a picture that stays dark in both themes.
const HERO_CLASS =
  'relative flex flex-col overflow-hidden bg-black text-white [--bar:0px] sm:[--bar:4rem]'

export function MoviePage() {
  const { movieId = '' } = useParams()

  const { data: movie, error, isPending, refetch } = useQuery({
    queryKey: ['movie', movieId],
    queryFn: ({ signal }) => getMovie(movieId, signal),
    staleTime: 5 * 60 * 1000,
    retry: shouldRetry,
  })

  const title = movie?.title ?? null

  // On this page the header shows the film's name instead of the site's.
  useEffect(() => {
    setHeaderTitle(title)

    return () => setHeaderTitle(null)
  }, [title])

  if (isPending) {
    return (
      <div aria-busy="true">
        <div className={HERO_CLASS} style={{ height: HERO_HEIGHT }}>
          <div className="absolute inset-x-0 top-0 h-(--bar) bg-black" />
          <div className="absolute inset-x-0 bottom-0 h-(--bar) bg-black" />
          <Container className="flex flex-1 animate-pulse items-end gap-8 pb-[calc(var(--bar)+2.5rem)]">
            <div className="hidden aspect-[2/3] w-48 rounded-xl bg-white/10 md:block lg:w-56" />
            <div className="flex-1 space-y-4">
              <div className="h-3 w-64 rounded bg-white/10" />
              <div className="h-16 w-2/3 rounded bg-white/10" />
              <div className="h-12 w-72 rounded-full bg-white/10" />
            </div>
          </Container>
        </div>
      </div>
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
      <Container className="pb-10 pt-28">
        <ErrorMessage error={error} onRetry={() => refetch()} />
      </Container>
    )
  }

  const year = movie.release_date ? movie.release_date.slice(0, 4) : null
  const runtime = formatRuntime(movie.runtime)
  const rating = movie.vote_average > 0 ? movie.vote_average.toFixed(1) : null
  const cast = movie.credits.cast.slice(0, CAST_LIMIT)
  const directors = movie.credits.crew
    .filter(person => person.job === 'Director')
    .map(person => person.name)
  const trailer =
    movie.videos.results.find(
      video => video.site === 'YouTube' && video.type === 'Trailer',
    ) ?? movie.videos.results.find(video => video.site === 'YouTube')

  // The film's credits, laid out like the footer: role on the left,
  // names on the right. Missing facts are simply left out.
  const credits = [
    ['Directed by', directors.join(', ')],
    ['Starring', cast.slice(0, 3).map(person => person.name).join(', ')],
    ['Released', formatDate(movie.release_date)],
    ['Running time', runtime],
    ['Genres', movie.genres.map(genre => genre.name).join(', ')],
    ['Rating', rating && `${rating} / 10`],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]))

  return (
    <article>
      <section className={HERO_CLASS} style={{ height: HERO_HEIGHT }}>
        {movie.backdrop_path && (
          <img
            src={BACKDROP_URL + movie.backdrop_path}
            alt=""
            // One pixel past every edge: at fractional widths (Windows
            // display scaling) a scaled image can show a light seam along
            // its edge. The section clips the overflow.
            className="absolute -inset-px size-[calc(100%+2px)] max-w-none animate-pop object-cover object-top"
          />
        )}
        <div className="absolute inset-0 bg-linear-to-r from-black/90 via-black/50 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-linear-to-t from-black/80 to-transparent" />
        {/* Phones have no top bar, so the see-through header needs a shade. */}
        <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/70 to-transparent sm:hidden" />

        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-(--bar) origin-top animate-letterbox bg-black"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-(--bar) origin-bottom animate-letterbox bg-black"
        />

        <Container className="relative flex min-h-0 flex-1 items-end gap-8 pb-[calc(var(--bar)+2.5rem)] pt-24 lg:gap-12">
          <div className="hidden w-48 shrink-0 md:block lg:w-56">
            {movie.poster_path ? (
              <img
                src={POSTER_URL + movie.poster_path}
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
            {/* Film metadata reads like a timecode. */}
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.18em] text-amber-400">
              <span>Feature presentation</span>
              {[year, runtime].filter(Boolean).map(fact => (
                <Fragment key={fact}>
                  <span className="text-white/40">—</span>
                  <span className="text-white/70">{fact}</span>
                </Fragment>
              ))}
              {rating && (
                <>
                  <span className="text-white/40">—</span>
                  <span className="flex items-center gap-1 text-white/70">
                    <StarIcon className="text-amber-400" />
                    {rating}
                  </span>
                </>
              )}
            </p>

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
              {trailer && (
                <a
                  href="#trailer"
                  onClick={event => {
                    event.preventDefault()
                    document
                      .getElementById('trailer')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                  className="group/cta inline-flex h-12 items-center gap-3 rounded-full bg-amber-400 pl-5 pr-6 font-semibold text-black shadow-[0_8px_30px_-8px] shadow-amber-400/60 transition hover:bg-amber-300"
                >
                  <PlayIcon className="transition-transform duration-300 group-hover/cta:scale-110" />
                  Watch trailer
                </a>
              )}

              {/* Frosted glass over the picture, like the home banner. */}
              <FavoriteButton
                movie={movie}
                withLabel
                className="h-12! bg-white/10! px-6! text-white! ring-white/20! backdrop-blur-md hover:bg-white/20!"
              />
            </div>
          </div>
        </Container>
      </section>

      <Container className="space-y-20 py-16">
        <section className="grid gap-12 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            <SectionHeading eyebrow="Reel 01 — Synopsis" title="The story" />
            <p className="max-w-3xl text-lg leading-relaxed text-ink/85">
              {movie.overview || 'No overview available.'}
            </p>
          </div>

          {credits.length > 0 && (
            <dl className="grid h-fit grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3 border-t border-line pt-6 font-mono text-xs md:mt-[4.75rem]">
              {credits.map(([role, value]) => (
                <Fragment key={role}>
                  <dt className="uppercase tracking-[0.18em] text-muted">
                    {role}
                  </dt>
                  <dd className="text-ink">{value}</dd>
                </Fragment>
              ))}
            </dl>
          )}
        </section>

        {cast.length > 0 && (
          <section>
            <SectionHeading
              eyebrow="Reel 02 — Cast"
              title="In front of the camera"
            />
            <ul className="scrollbar-none -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
              {cast.map(person => (
                <li key={person.id} className="group/person w-32 shrink-0 sm:w-36">
                  <div className="aspect-[2/3] overflow-hidden rounded-xl bg-raised ring-1 ring-line transition group-hover/person:ring-accent">
                    {person.profile_path ? (
                      <img
                        src={PROFILE_URL + person.profile_path}
                        alt={person.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover/person:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-mono text-xs text-muted">
                        No photo
                      </div>
                    )}
                  </div>
                  <p className="mt-3 truncate font-semibold" title={person.name}>
                    {person.name}
                  </p>
                  <p
                    className="mt-0.5 truncate font-mono text-xs text-muted"
                    title={person.character}
                  >
                    {person.character || '—'}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {trailer && (
          // scroll-mt keeps the heading clear of the header when the
          // "Watch trailer" button scrolls here.
          <section id="trailer" className="scroll-mt-24">
            <SectionHeading eyebrow="Reel 03 — Trailer" title="Now playing" />
            <div className="max-w-5xl">
              <TrailerPlayer
                videoKey={trailer.key}
                name={trailer.name}
                backdropPath={movie.backdrop_path}
              />
            </div>
          </section>
        )}
      </Container>
    </article>
  )
}
