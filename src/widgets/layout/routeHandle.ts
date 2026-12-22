import { useMatches, useSearchParams } from 'react-router-dom'
import { readChoice } from '@/features/mood/moods'
import { useFavorites } from '@/features/watchlist/store'

// What a route tells the layout about its page (set in app/router.tsx).
export interface RouteHandle {
  // The page opens with a full-width picture that runs under the header.
  // 'with-saved' only once the watchlist has films, 'with-mood' only once a
  // mood is chosen.
  hero?: 'always' | 'with-saved' | 'with-mood'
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
  const [params] = useSearchParams()

  return (
    hero === 'always' ||
    (hero === 'with-saved' && hasSavedFilms) ||
    (hero === 'with-mood' && readChoice(params).mood !== null)
  )
}
