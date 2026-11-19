import type { RefObject } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useHeaderScroll } from '@/shared/hooks/useHeaderScroll'
import { useFavorites } from '@/features/watchlist/store'
import { useHeaderTitle } from '@/widgets/layout/headerTitle'
import { toggleTheme, useTheme } from '@/features/theme/store'
import { Button } from '@/shared/ui/Button'
import {
  ArrowLeftIcon,
  BookmarkIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from '@/shared/ui/icons'
import { Logo } from '@/shared/ui/Logo'
import { pad } from '@/shared/lib/format'

const BRAND = 'min-w-0 truncate font-display text-xl tracking-[0.06em] sm:text-[1.75rem]'

interface Props {
  onOpenSearch: () => void
  searchButtonRef: RefObject<HTMLButtonElement | null>
  // Keeps the header on screen whatever the scroll does (search is open).
  pinned: boolean
}

// The header reacts to the page: see-through while resting on top of a
// hero image, solid once content scrolls under it, out of the way while the
// reader moves down and back the moment they move up.
export function Header({ onOpenSearch, searchButtonRef, pinned }: Props) {
  const favoritesCount = useFavorites().length
  const theme = useTheme()
  const title = useHeaderTitle()
  const { atTop, hidden } = useHeaderScroll()
  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === '/'
  const isMoviePage = location.pathname.startsWith('/movie/')
  // The home page opens with a video that is dark in both themes.
  // The home and movie pages open with a picture that is dark in both
  // themes, so over it the header uses the dark colours.
  // The watchlist has one too, once something is saved.
  const isWatchlistWithHero =
    location.pathname === '/watchlist' && favoritesCount > 0
  const onDarkImage = (isHome || isMoviePage || isWatchlistWithHero) && atTop

  // A page opened directly has no history entry to go back to.
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1))

  return (
    <header
      data-theme={onDarkImage ? 'dark' : undefined}
      className={`fixed inset-x-0 top-0 z-40 text-ink transition duration-300 ${
        hidden && !pinned ? '-translate-y-full' : ''
      } ${
        atTop
          ? 'border-b border-transparent'
          : 'border-b border-line bg-bg/80 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-1">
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

          {/*
            The movie page shows the film's name instead of the site's; the
            two never appear together. While the film is still loading that
            spot stays empty rather than flashing the site name.
          */}
          {isMoviePage ? (
            title && (
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                title="Back to top"
                className={`${BRAND} cursor-pointer text-left`}
              >
                {title}
              </button>
            )
          ) : (
            <Link
              to="/"
              className={BRAND}
              onClick={event => {
                // Already home: the link would do nothing, so go back to
                // the top instead, as most sites do.
                if (isHome) {
                  event.preventDefault()
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }
              }}
            >
              <Logo />
            </Link>
          )}
        </div>

        <nav className="flex shrink-0 items-center gap-1" aria-label="Main">
          <Button
            ref={searchButtonRef}
            variant="ghost"
            size="icon"
            onClick={onOpenSearch}
            aria-label="Search and filter movies"
          >
            <SearchIcon />
          </Button>

          <NavLink
            to="/watchlist"
            className={({ isActive }) =>
              `flex h-10 items-center gap-2 rounded-full px-3 text-sm font-medium transition hover:text-ink ${
                isActive ? 'text-accent' : 'text-muted'
              }`
            }
          >
            <BookmarkIcon className="text-lg" />
            <span className="hidden sm:inline">Watchlist</span>
            {favoritesCount > 0 && (
              // A counter in the timecode style: two digits, outlined.
              <span
                className="rounded-md px-1.5 py-0.5 font-mono text-xs text-accent ring-1 ring-accent/50"
                aria-label={`${favoritesCount} saved`}
              >
                {pad(favoritesCount)}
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
      </div>
    </header>
  )
}
