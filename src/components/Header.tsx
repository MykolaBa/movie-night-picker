import type { RefObject } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useHeaderScroll } from '../hooks/useHeaderScroll'
import { HEADER_VARIANT } from '../lib/headerVariant'
import { useFavorites } from '../store/favorites'
import { useHeaderTitle } from '../store/headerTitle'
import { toggleTheme, useTheme } from '../store/theme'
import { Button } from './ui/Button'
import {
  ArrowLeftIcon,
  HeartIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from './ui/icons'

const BRAND = 'min-w-0 truncate font-display text-2xl tracking-wide transition duration-300 [grid-area:1/1] sm:text-3xl'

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
  const isIsland = HEADER_VARIANT === 'island'
  const showTitle = title.visible && title.text !== null
  // The home page opens with a video that is dark in both themes.
  const onDarkImage = isHome && atTop && !isIsland

  // A page opened directly has no history entry to go back to.
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1))

  const barStyle = atTop
    ? 'border-b border-transparent'
    : 'border-b border-line bg-bg/80 backdrop-blur-md'

  return (
    <header
      data-theme={onDarkImage ? 'dark' : undefined}
      className={`fixed inset-x-0 top-0 z-40 text-ink transition duration-300 ${
        hidden && !pinned ? '-translate-y-full' : ''
      } ${isIsland ? 'px-3 pt-3' : barStyle}`}
    >
      <div
        className={`mx-auto flex items-center justify-between gap-2 ${
          isIsland
            ? 'h-14 max-w-5xl rounded-full bg-surface/85 pl-5 pr-2 shadow-xl ring-1 ring-line backdrop-blur-md'
            : 'h-16 max-w-7xl px-4 sm:px-6'
        }`}
      >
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

          {/* Both names share one grid cell and trade places. */}
          <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] items-center">
            <Link
              to="/"
              aria-hidden={showTitle}
              tabIndex={showTitle ? -1 : undefined}
              className={`${BRAND} ${
                showTitle ? 'pointer-events-none -translate-y-3 opacity-0' : ''
              }`}
            >
              Movie Night <span className="text-accent">Picker</span>
            </Link>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-hidden={!showTitle}
              tabIndex={showTitle ? undefined : -1}
              title="Back to top"
              className={`${BRAND} cursor-pointer text-left ${
                showTitle ? '' : 'pointer-events-none translate-y-3 opacity-0'
              }`}
            >
              {title.text}
            </button>
          </div>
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
      </div>
    </header>
  )
}
