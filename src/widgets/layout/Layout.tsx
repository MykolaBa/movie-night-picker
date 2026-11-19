import { useCallback, useEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { Header } from '@/widgets/layout/Header'
import { SearchPanel } from '@/features/search/SearchPanel'
import { useSearchPanel } from '@/features/search/useSearchPanel'
import { Container } from '@/shared/ui/Container'
import { CreditsList } from '@/shared/ui/CreditsList'
import { Logo } from '@/shared/ui/Logo'
import { useFavorites } from '@/features/watchlist/store'

const CREDITS: [string, string][] = [
  ['Film data', 'TMDB'],
  ['Trailers', 'YouTube'],
  ['Built with', 'React · TypeScript · Tailwind'],
]

export function Layout() {
  const searchButtonRef = useRef<HTMLButtonElement>(null)
  const { pathname } = useLocation()
  const search = useSearchPanel()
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

  const { close } = search
  const closeSearch = useCallback(() => {
    close()
    // Put keyboard users back where they were.
    searchButtonRef.current?.focus()
  }, [close])

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        onOpenSearch={search.open}
        searchButtonRef={searchButtonRef}
        pinned={search.isOpen}
      />

      <main className={`flex-1 ${hasHero ? '' : 'pt-20'}`}>
        <Outlet />
      </main>

      {/* The footer is laid out like closing credits. */}
      <footer className="mt-16 border-t border-line py-14 text-center">
        <Container className="flex flex-col items-center">
          <Logo className="text-2xl" />

          <CreditsList centered items={CREDITS} className="mt-8" />

          <p className="mt-8 max-w-md text-xs text-muted">
            This product uses the TMDB API but is not endorsed or certified by
            TMDB.
          </p>
          <p className="mt-6 font-mono text-xs tracking-[0.3em] text-muted">
            — fin —
          </p>
        </Container>
      </footer>

      {search.isOpen && <SearchPanel onClose={closeSearch} />}
    </div>
  )
}
