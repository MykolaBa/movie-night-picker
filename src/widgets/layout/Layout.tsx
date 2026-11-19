import { Fragment, useCallback, useEffect, useRef } from 'react'
import {
  Outlet,
  useLocation,
  useNavigate,
  useNavigationType,
  useSearchParams,
} from 'react-router-dom'
import { Header } from '@/widgets/layout/Header'
import { SearchPanel } from '@/features/search/SearchPanel'
import { Container } from '@/shared/ui/Container'
import { Logo } from '@/shared/ui/Logo'
import { useFavorites } from '@/features/watchlist/store'

const CREDITS = [
  ['Film data', 'TMDB'],
  ['Trailers', 'YouTube'],
  ['Built with', 'React · TypeScript · Tailwind'],
]

export function Layout() {
  const searchButtonRef = useRef<HTMLButtonElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { pathname } = location
  // The search panel lives in the address (?search=open plus its query and
  // filters). Opening a film leaves that address behind, and the browser's
  // Back button returns to it: panel open, filters and results as they were.
  const isSearchOpen = searchParams.has('search')
  const openedHere = (location.state as { searchOpenedHere?: boolean } | null)
    ?.searchOpenedHere
  const navigationType = useNavigationType()
  // These pages open with a full-width image that runs under the header;
  // every other page starts below it.
  const hasSavedFilms = useFavorites().length > 0
  const hasHero =
    pathname === '/' ||
    pathname.startsWith('/movie/') ||
    (pathname === '/watchlist' && hasSavedFilms)

  // A newly opened page starts at its top. Going back is left alone so the
  // browser can return to where the reader was.
  useEffect(() => {
    if (navigationType !== 'POP') {
      window.scrollTo(0, 0)
    }
  }, [pathname, navigationType])

  const openSearch = () => {
    navigate(
      { pathname, search: '?search=open' },
      { state: { searchOpenedHere: true } },
    )
  }

  const closeSearch = useCallback(() => {
    if (openedHere) {
      // Step back over the history entry that opening the panel added, so
      // Back afterwards does not reopen it.
      navigate(-1)
    } else {
      // Arrived with the panel already open (a shared link, a reload).
      setSearchParams({}, { replace: true })
    }

    // Put keyboard users back where they were.
    searchButtonRef.current?.focus()
  }, [openedHere, navigate, setSearchParams])

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        onOpenSearch={openSearch}
        searchButtonRef={searchButtonRef}
        pinned={isSearchOpen}
      />

      <main className={`flex-1 ${hasHero ? '' : 'pt-20'}`}>
        <Outlet />
      </main>

      {/* The footer is laid out like closing credits. */}
      <footer className="mt-16 border-t border-line py-14 text-center">
        <Container className="flex flex-col items-center">
          <Logo className="text-2xl" />

          <dl className="mt-8 grid grid-cols-[1fr_auto_1fr] gap-x-4 gap-y-2 font-mono text-xs">
            {CREDITS.map(([role, name]) => (
              <Fragment key={role}>
                <dt className="text-right uppercase tracking-[0.18em] text-muted">
                  {role}
                </dt>
                <span aria-hidden="true" className="text-line">
                  —
                </span>
                <dd className="text-left text-ink">{name}</dd>
              </Fragment>
            ))}
          </dl>

          <p className="mt-8 max-w-md text-xs text-muted">
            This product uses the TMDB API but is not endorsed or certified by
            TMDB.
          </p>
          <p className="mt-6 font-mono text-xs tracking-[0.3em] text-muted">
            — fin —
          </p>
        </Container>
      </footer>

      {isSearchOpen && <SearchPanel onClose={closeSearch} />}
    </div>
  )
}
