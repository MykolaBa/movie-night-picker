import type { Services } from '@/entities/movie/model'
import type { Scenario } from '@/features/evening/scenario'
import { useMyServices } from '@/features/where-to-watch/myServices'
import { useRegion } from '@/features/where-to-watch/region'

// The services to look for films on first. None when the script does not ask for
// that, or the visitor has marked none that TMDB knows.
export function useEveningServices({ where }: Scenario): Services | undefined {
  const region = useRegion()
  const ids = useMyServices().filter(id => typeof id === 'number')

  return where === 'mine' && ids.length > 0 ? { ids, region } : undefined
}
