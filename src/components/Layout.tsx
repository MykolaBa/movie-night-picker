import { Link, NavLink, Outlet } from 'react-router-dom'
import { useFavorites } from '../store/favorites'
import { toggleTheme, useTheme } from '../store/theme'
import { Button } from './ui/Button'
import { Container } from './ui/Container'
import { HeartIcon, MoonIcon, SunIcon } from './ui/icons'

function navLinkClass({ isActive }: { isActive: boolean }) {
  return `flex h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold transition hover:text-ink ${
    isActive ? 'text-accent' : 'text-muted'
  }`
}

export function Layout() {
  const favoritesCount = useFavorites().length
  const theme = useTheme()

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
        <Container className="flex h-16 items-center justify-between gap-2">
          <Link
            to="/"
            className="font-display text-2xl tracking-wide sm:text-3xl"
          >
            Movie Night <span className="text-accent">Picker</span>
          </Link>

          <nav className="flex items-center gap-1" aria-label="Main">
            <NavLink
              to="/"
              end
              className={state => `max-sm:hidden ${navLinkClass(state)}`}
            >
              Discover
            </NavLink>

            <NavLink to="/watchlist" className={navLinkClass}>
              <HeartIcon className="text-base" />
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
    </div>
  )
}
