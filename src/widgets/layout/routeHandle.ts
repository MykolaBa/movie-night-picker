import { useMatches } from 'react-router-dom'
import { useFavorites } from '@/features/watchlist/store'

// What a route tells the layout about its page (set in app/router.tsx).
export interface RouteHandle {
  // The page opens with a full-width picture that runs under the header.
  // 'with-saved' only once the watchlist has films.
  hero?: 'always' | 'with-saved'
  // The header shows the film's name instead of the site's.
  filmTitle?: boolean
}

export function useRouteHandle(): RouteHandle {
  const matches = useMatches()

  return (matches.at(-1)?.handle ?? {}) as RouteHandle
}

export function useHasHero() {
  const { hero } = useRouteHandle()
  const hasSavedFilms = useFavorites().length > 0

  return hero === 'always' || (hero === 'with-saved' && hasSavedFilms)
}
