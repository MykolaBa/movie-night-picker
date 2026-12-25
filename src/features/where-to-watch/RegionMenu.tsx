import { useQuery } from '@tanstack/react-query'
import { movieQueries } from '@/entities/movie/queries'
import { useText } from '@/shared/i18n'
import { Dropdown } from '@/shared/ui/Dropdown'
import { HOME_REGION, setRegion, useRegion } from './region'
import { useCountryNames } from './useCountryNames'

export function RegionMenu() {
  const text = useText()
  const region = useRegion()
  const byName = useCountryNames()
  const { data: allRegions = [] } = useQuery(movieQueries.watchRegions())

  return (
    <Dropdown
      label={text.watch.country}
      value={region}
      onChange={setRegion}
      // Every country, for every film: a menu that listed only those with the
      // film would change as people choose from it. (The first two are there
      // in case the list has not loaded.)
      options={byName([...new Set([HOME_REGION, region, ...allRegions])])}
    />
  )
}
