import { useQuery } from '@tanstack/react-query'
import { movieQueries } from '@/entities/movie/queries'
import { useMyServices } from './myServices'
import { useRegion } from './region'
import { getSearchLinks } from './searchLinks'
import { pickKnown } from './services'

// The services of the visitor's country, and which of them they have.
export function useServicesHere() {
  const region = useRegion()
  const mine = useMyServices()
  const { data = [] } = useQuery(movieQueries.watchServices(region))
  const providers = pickKnown(data)

  return {
    region,
    // Those to choose from.
    providers,
    // Services marked in another country do not count in this one.
    ids: providers.map(provider => provider.id).filter(id => mine.includes(id)),
    // Marked ones that can only be searched.
    searchNames: getSearchLinks(region, '')
      .map(link => link.name)
      .filter(name => mine.includes(name)),
  }
}
