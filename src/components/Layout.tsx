import { useCallback, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useFavorites } from '../store/favorites'
import { toggleTheme, useTheme } from '../store/theme'
import { SearchPanel } from './SearchPanel'
import { Button } from './ui/Button'
import { Container } from './ui/Container'
import {
  ArrowLeftIcon,
  HeartIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from './ui/icons'

export function Layout() {
  const favoritesCount = useFavorites().length
  const theme = useTheme()
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const searchButtonRef = useRef<HTMLButtonElement>(null)

  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === '/'

  // A page opened directly has no history entry to go back to.
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1))

  const closeSearch = useCallback(() => {
    setIsSearchOpen(false)
    // Put keyboard users back where they were.
    searchButtonRef.current?.focus()
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
        <Container className="flex h-16 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1">
            {!isHome && (
              <Button
                variant="ghost"
                size="icon"
                onClick={goBack}
                aria-label="Go back"
                className="-ml-2"
              >
                <ArrowLeftIcon />
              </Button>
            )}

            <Link
              to="/"
              className="truncate font-display text-2xl tracking-wide sm:text-3xl"
            >
              Movie Night <span className="text-accent">Picker</span>
            </Link>
          </div>

          <nav className="flex items-center gap-1" aria-label="Main">
            <Button
              ref={searchButtonRef}
              variant="ghost"
              size="icon"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search and filter movies"
            >
              <SearchIcon />
            </Button>

            <NavLink
              to="/watchlist"
              className={({ isActive }) =>
                `flex h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold transition hover:text-ink ${
                  isActive ? 'text-accent' : 'text-muted'
                }`
              }
            >
              <HeartIcon className="text-lg" />
              <span className="hidden sm:inline">Watchlist</span>
              {favoritesCount > 0 && (
                <span
                  className="rounded-full bg-accent px-2 py-0.5 text-xs text-on-accent"
                  aria-label={`${favoritesCount} saved`}
                >
                  {favoritesCount}
                </span>
              )}
            </NavLink>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </Button>
          </nav>
        </Container>
      </header>

      <main className="flex-1">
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
