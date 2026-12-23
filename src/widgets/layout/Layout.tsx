import { useCallback, useEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { Header } from '@/widgets/layout/Header'
import { SearchPanel } from '@/features/search/SearchPanel'
import { useSearchPanel } from '@/features/search/useSearchPanel'
import { Container } from '@/shared/ui/Container'
import { CreditsList } from '@/shared/ui/CreditsList'
import { Logo } from '@/shared/ui/Logo'
import { useBackdrop } from '@/widgets/layout/routeHandle'
import { useText } from '@/shared/i18n'

export function Layout() {
  const text = useText()
  const searchButtonRef = useRef<HTMLButtonElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const { pathname, hash } = useLocation()
  const search = useSearchPanel()
  const navigationType = useNavigationType()
  // Pages with a hero image start under the header; the rest below it.
  const hasHero = useBackdrop() !== 'page'

  // A newly opened page starts at its top, unless the link names a part of it,
  // which the page then scrolls to. Going back is left alone so the browser can
  // return to where the reader was.
  const place = pathname + hash
  const shownPlace = useRef(place)

  useEffect(() => {
    // A change in the query alone (a filter, an answer) is the same page.
    if (shownPlace.current === place) {
      return
    }

    shownPlace.current = place

    if (navigationType !== 'POP' && !hash) {
      window.scrollTo(0, 0)
    }
  }, [place, hash, navigationType])

  // Opening a page removes the link that had focus. Carry on from the start of
  // the new page, not of the document, as a full page load would let a screen
  // reader do. An open search panel keeps the focus it has.
  const focusedPath = useRef(pathname)
  const isSearchOpen = search.isOpen

  useEffect(() => {
    if (focusedPath.current !== pathname) {
      focusedPath.current = pathname

      if (!isSearchOpen) {
        mainRef.current?.focus({ preventScroll: true })
      }
    }
  }, [pathname, isSearchOpen])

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

      <main
        ref={mainRef}
        tabIndex={-1}
        className={`min-h-screen flex-1 outline-none ${hasHero ? '' : 'pt-20'}`}
      >
        <Outlet />
      </main>

      {/* The footer is laid out like closing credits. */}
      <footer className="mt-16 border-t border-line py-14 text-center">
        <Container className="flex flex-col items-center">
          <Logo className="text-2xl" />

          <CreditsList centered items={[
              [text.footer.filmData, 'TMDB'],
              [text.footer.trailers, 'YouTube'],
              [text.footer.builtWith, 'React · TypeScript · Tailwind'],
            ]} className="mt-8" />

          {/* TMDB asks for this exact wording, so it is not translated. */}
          <p lang="en" className="mt-8 max-w-md text-xs text-muted">
            This product uses the TMDB API but is not endorsed or certified by
            TMDB.
          </p>
          <p className="mt-6 font-mono text-xs tracking-[0.3em] text-muted">
            — {text.footer.end} —
          </p>
        </Container>
      </footer>

      {search.isOpen && <SearchPanel onClose={closeSearch} />}
    </div>
  )
}
