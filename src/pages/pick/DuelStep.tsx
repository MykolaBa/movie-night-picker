import { getMovieImage } from '@/entities/movie/model'
import { MovieMeta } from '@/entities/movie/ui/MovieMeta'
import type { Duel } from '@/features/evening/duel'
import type { Scenario } from '@/features/evening/scenario'
import { useText } from '@/shared/i18n'
import { formatRuntime, formatYear } from '@/shared/lib/format'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { Container } from '@/shared/ui/Container'
import { HeroText } from '@/shared/ui/LetterboxHero'
import { useArgument } from './castMember'
import type { CastFilm } from './castMember'

interface Props {
  scenario: Scenario
  cast: CastFilm[]
  duel: Duel<CastFilm>
  // Which of the two: 0 is the first.
  onChoose: (side: number) => void
}

export function DuelStep({ scenario, cast, duel, onChoose }: Props) {
  const text = useText()
  const getArgument = useArgument(scenario, cast)
  const { round, rounds, pair } = duel

  const getHint = () => {
    if (round === rounds) {
      return text.evening.duelLast
    }

    return round === 1 ? text.evening.duelFirst : text.evening.duelNext
  }

  return (
    <Container className="max-sm:px-0">
      <div className="mb-5 max-sm:px-4">
        <p className="type-label text-accent">{text.evening.duel(round, rounds)}</p>
        <h1 className="type-section mt-1">{text.evening.duelQuestion}</h1>
        <p className="mt-1 max-w-3xl text-pretty text-ink/85">{getHint()}</p>
      </div>

      {/* Both films in one letterbox frame; the pictures are dark in both themes. */}
      <ul data-theme="dark" className="grid gap-1 bg-letterbox text-white sm:grid-cols-2 sm:py-4">
        {pair.map((film, side) => {
          const { movie, role } = film
          const image = getMovieImage(movie)

          return (
            <li
              key={movie.id}
              style={{ viewTransitionName: `film-${movie.id}`, viewTransitionClass: 'rival' }}
              className="group relative flex min-h-64 flex-col justify-end overflow-hidden p-4 sm:min-h-[27rem] sm:p-7"
            >
              {image && (
                <img
                  src={image}
                  alt=""
                  className="absolute inset-0 size-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-black/95 via-black/45 to-transparent" />
              <div className="relative">
                <HeroText>
                  <p className="type-label text-gold">
                    {side === 0 && round > 1 ? text.evening.champion : text.evening.roles[role]}
                  </p>
                  <h2 className="type-section mt-1 line-clamp-2">{movie.title}</h2>
                  <MovieMeta
                    onImage
                    facts={[formatYear(movie.releaseDate), formatRuntime(movie.runtime)]}
                    rating={movie.rating}
                    className="mt-1"
                  />
                  <p className="mt-2 max-w-lg text-pretty text-[0.9375rem] text-white/90 max-sm:hidden">
                    {getArgument(film)}
                  </p>
                </HeroText>
                {/* Its press area is the whole side. */}
                <button
                  type="button"
                  onClick={() => onChoose(side)}
                  aria-label={`${text.evening.choose}: ${movie.title}`}
                  className={buttonStyles({ variant: 'cta', className: 'mt-3 sm:mt-5' })}
                >
                  {text.evening.choose}
                  <span aria-hidden="true" className="absolute -inset-[100vmax] z-10" />
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </Container>
  )
}
