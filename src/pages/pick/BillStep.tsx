import { Link } from 'react-router-dom'
import type { Member } from '@/features/evening/castBill'
import type { Scenario } from '@/features/evening/scenario'
import { WatchStatusLine } from '@/features/where-to-watch/WatchStatusLine'
import { useText } from '@/shared/i18n'
import { Button } from '@/shared/ui/Button'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { Container } from '@/shared/ui/Container'
import { useArgument } from './castMember'
import type { CastFilm } from './castMember'
import { FilmBanner } from './FilmBanner'
import { SupportingFilm } from './SupportingFilm'

// When each smaller film comes in, once the screen has faded in.
const DELAYS = [120, 170, 210, 240]

interface Props {
  // Reached just now, not on the way back.
  isArriving: boolean
  scenario: Scenario
  cast: CastFilm[]
  onReplace: (member: Member) => void
  onDuel: () => void
  onChangeScript: () => void
}

// The bill: the main role large, the rest under it.
export function BillStep({
  isArriving,
  scenario,
  cast,
  onReplace,
  onDuel,
  onChangeScript,
}: Props) {
  const text = useText()
  const getArgument = useArgument(scenario, cast)
  const [lead, ...others] = cast

  if (!lead) {
    return null
  }

  return (
    <>
      <FilmBanner
        film={{
          movie: lead.movie,
          label: text.evening.roles[lead.role],
          argument: getArgument(lead),
        }}
      >
        <Link
          to={`/movie/${lead.movie.id}`}
          className={buttonStyles({ variant: 'cta', size: 'lg' })}
        >
          {text.picker.watch}
        </Link>
        {scenario.where === 'mine' && (
          // Grey would be lost on a bright picture.
          <div className="[--muted:var(--color-white)]">
            <WatchStatusLine movie={lead.movie} />
          </div>
        )}
      </FilmBanner>

      <Container className="py-10">
        {others.length > 0 && (
          <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((film, index) => (
              // By role, so replacing a film keeps the focus on its button.
              <li
                key={film.role}
                className={isArriving ? 'animate-rise' : undefined}
                style={{ animationDelay: `${DELAYS[index]}ms` }}
              >
                <SupportingFilm
                  film={film}
                  argument={getArgument(film)}
                  scenario={scenario}
                  bill={cast}
                  onReplace={onReplace}
                />
              </li>
            ))}
          </ul>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-8">
          {others.length > 0 && (
            <div className="max-w-2xl">
              <h2 className="type-section">{text.evening.undecided}</h2>
              <p className="mt-1 text-pretty text-ink/85">
                {text.evening.duelIntro(others.length)}
              </p>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            {others.length > 0 && (
              <Button size="lg" onClick={onDuel}>
                {text.evening.startDuel}
              </Button>
            )}
            <Button variant="secondary" size="lg" onClick={onChangeScript}>
              {text.evening.changeScript}
            </Button>
          </div>
        </div>
      </Container>
    </>
  )
}
