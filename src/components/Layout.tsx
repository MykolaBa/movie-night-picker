import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { Header } from './Header'
import { SearchPanel } from './SearchPanel'
import { Container } from './ui/Container'

export function Layout() {
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const searchButtonRef = useRef<HTMLButtonElement>(null)
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  // These pages open with a full-width image that runs under the header;
  // every other page starts below it.
  const hasHero = pathname === '/' || pathname.startsWith('/movie/')

  // A newly opened page starts at its top. Going back is left alone so the
  // browser can return to where the reader was.
  useEffect(() => {
    if (navigationType !== 'POP') {
      window.scrollTo(0, 0)
    }
  }, [pathname, navigationType])

  const closeSearch = useCallback(() => {
    setIsSearchOpen(false)
    // Put keyboard users back where they were.
    searchButtonRef.current?.focus()
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        searchButtonRef={searchButtonRef}
        pinned={isSearchOpen}
      />

      <main className={`flex-1 ${hasHero ? '' : 'pt-20'}`}>
        <Outlet />
      </main>

      <footer className="border-t border-line py-6 text-center text-sm text-muted">
        <Container>
          This product uses the TMDB API but is not endorsed or certified by
          TMDB.
        </Container>
      </footer>

      {isSearchOpen && <SearchPanel onClose={closeSearch} />}
    </div>
  )
}
