import { Link } from 'react-router-dom'
import type { DuelResult } from '@/features/evening/duel'
import type { Scenario } from '@/features/evening/scenario'
import { useText } from '@/shared/i18n'
import { Button } from '@/shared/ui/Button'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { useArgument } from './castMember'
import type { CastFilm } from './castMember'
import { FilmBanner } from './FilmBanner'

interface Props {
  // Reached just now, not on the way back.
  isArriving: boolean
  scenario: Scenario
  cast: CastFilm[]
  result: DuelResult<CastFilm>
  onBack: () => void
  onNewScript: () => void
}

export function WinnerStep({
  isArriving,
  scenario,
  cast,
  result,
  onBack,
  onNewScript,
}: Props) {
  const text = useText()
  const getArgument = useArgument(scenario, cast)
  const { winner, wins } = result

  return (
    <FilmBanner
      tall
      isFinale={isArriving}
      film={{
        movie: winner.movie,
        label: text.picker.pick,
        argument: `${text.evening.won(text.evening.roles[winner.role], wins)} ${getArgument(winner)}`,
      }}
    >
      <Link
        to={`/movie/${winner.movie.id}#watch`}
        className={buttonStyles({ variant: 'cta', size: 'lg' })}
      >
        {text.watch.title}
      </Link>
      <Button variant="glass" size="lg" onClick={onBack}>
        {text.evening.backToBill}
      </Button>
      <Button variant="glass" size="lg" onClick={onNewScript}>
        {text.evening.newScript}
      </Button>
    </FilmBanner>
  )
}
