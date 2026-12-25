import type { RefObject } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useHeaderScroll } from '@/shared/hooks/useHeaderScroll'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'
import { useFavorites } from '@/features/watchlist/store'
import { useHeaderTitle } from '@/widgets/layout/headerTitle'
import { useBackdrop, useRouteHandle } from '@/widgets/layout/routeHandle'
import { useTheme } from '@/features/theme/store'
import { switchTheme } from '@/features/theme/switchTheme'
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
import { getScrollBehavior } from '@/shared/lib/scrollBehavior'
import { setLanguage, useLanguage, useText } from '@/shared/i18n'

const BRAND = 'type-brand min-w-0 truncate text-xl/[1.2] sm:text-[1.75rem]/[1.2]'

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
  const text = useText()
  const favoritesCount = useFavorites().length
  const theme = useTheme()
  const language = useLanguage()
  const title = useHeaderTitle()
  const { atTop, hidden } = useHeaderScroll()
  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === '/'
  const { filmTitle } = useRouteHandle()
  const backdrop = useBackdrop()
  // From this width a banner has bars (LetterboxHero), and the header sits on
  // the upper one, which follows the theme. On a phone it lies on the picture.
  const hasBars = useMediaQuery('(min-width: 40rem)')
  const onDark = atTop && (backdrop === 'dark' || (backdrop === 'banner' && !hasBars))

  // A page opened directly has no history entry to go back to.
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1))

  return (
    <header
      data-theme={onDark ? 'dark' : undefined}
      className={`fixed inset-x-0 top-0 z-40 text-ink transition duration-300 ${
        // Tabbing into the hidden header brings it back.
        hidden && !pinned ? '-translate-y-full has-[:focus-visible]:translate-y-0' : ''
      } ${
        atTop
          ? 'border-b border-transparent'
          : 'border-b border-line bg-bg/95 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-1">
          {!isHome && (
            <Button
              variant="ghost"
              size="icon"
              onClick={goBack}
              aria-label={text.nav.back}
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
          {filmTitle ? (
            title && (
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: getScrollBehavior() })}
                title={text.nav.toTop}
                // The narrowest screens would show one letter of it.
                className={`${BRAND} cursor-pointer text-left max-[21rem]:hidden`}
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
                  window.scrollTo({ top: 0, behavior: getScrollBehavior() })
                }
              }}
            >
              <Logo compact={!isHome} />
            </Link>
          )}
        </div>

        <nav className="flex shrink-0 items-center gap-1" aria-label={text.nav.main}>
          <Button
            ref={searchButtonRef}
            variant="ghost"
            size="icon"
            onClick={onOpenSearch}
            aria-label={text.nav.search}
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
            {/* Phones show the icon alone, but screen readers still need the name. */}
            <span className="max-sm:sr-only">{text.nav.watchlist}</span>
            {favoritesCount > 0 && (
              // A counter in the timecode style: two digits, outlined.
              <span
                className="rounded-md px-1.5 py-0.5 font-mono text-xs text-accent ring-1 ring-accent/50"
                aria-label={text.nav.saved(favoritesCount)}
              >
                {pad(favoritesCount)}
              </span>
            )}
          </NavLink>

          {/*
            Names the other language, in that language: the one a reader who
            needs the switch understands.
          */}
          <Button
            variant="ghost"
            size="icon"
            lang={language === 'en' ? 'uk' : 'en'}
            onClick={() => setLanguage(language === 'en' ? 'uk' : 'en')}
            aria-label={language === 'en' ? 'UA — українською' : 'EN — in English'}
          >
            <span className="font-mono text-xs font-semibold">
              {language === 'en' ? 'UA' : 'EN'}
            </span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={event => switchTheme(event.currentTarget)}
            // The icon changes: a press begun on the old one would be lost.
            className="*:pointer-events-none"
            aria-label={theme === 'dark' ? text.nav.lightTheme : text.nav.darkTheme}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </Button>
        </nav>
      </div>
    </header>
  )
}
