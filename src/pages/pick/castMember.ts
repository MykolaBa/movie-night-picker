import type { MovieDetails } from '@/entities/movie/model'
import { getArgument } from '@/features/evening/argument'
import type { Role } from '@/features/evening/roles'
import type { Scenario } from '@/features/evening/scenario'
import { useNow } from '@/shared/hooks/useNow'
import { useText } from '@/shared/i18n'

// A film of the bill with its details loaded.
export interface CastFilm {
  role: Role
  movie: MovieDetails
}

// Says why each film is on the bill, by the clock as it is now.
export function useArgument(scenario: Scenario, cast: CastFilm[]) {
  const text = useText()
  const now = useNow()
  const bill = cast.map(({ movie }) => movie)

  return ({ role, movie }: CastFilm) => getArgument(role, movie, { text, scenario, now, bill })
}
