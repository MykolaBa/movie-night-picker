import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { Header } from './Header'
import { SearchPanel } from './SearchPanel'
import { Container } from './ui/Container'
import { Logo } from './ui/Logo'

const CREDITS = [
  ['Film data', 'TMDB'],
  ['Trailers', 'YouTube'],
  ['Built with', 'React · TypeScript · Tailwind'],
]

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
