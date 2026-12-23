import { useMatches, useSearchParams } from 'react-router-dom'
import { getStep, readEvening } from '@/features/evening/address'
import { useFavorites } from '@/features/watchlist/store'

// What a route tells the layout about its page (set in app/router.tsx).
export interface RouteHandle {
  // The page opens with a full-width picture that runs under the header.
  // 'with-saved' only once the watchlist has films, 'with-bill' only
  // while the evening page casts its bill or shows it or the winner.
  hero?: 'always' | 'with-saved' | 'with-bill'
  // The header shows the film's name instead of the site's.
  filmTitle?: boolean
}

export function useRouteHandle(): RouteHandle {
  const matches = useMatches()

  return (matches.at(-1)?.handle ?? {}) as RouteHandle
}

// What the header rests on at the top of the page: a banner in a letterbox
// frame, a screen that is dark all over, or the page itself.
export function useBackdrop(): 'banner' | 'dark' | 'page' {
  const { hero } = useRouteHandle()
  const hasSavedFilms = useFavorites().length > 0
  const [params] = useSearchParams()
  const step = getStep(readEvening(params))

  if (hero === 'with-bill' && step === 'casting') {
    return 'dark'
  }

  const hasBanner =
    hero === 'always' ||
    (hero === 'with-saved' && hasSavedFilms) ||
    (hero === 'with-bill' && (step === 'bill' || step === 'winner'))

  return hasBanner ? 'banner' : 'page'
}
