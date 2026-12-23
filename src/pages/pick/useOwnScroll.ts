import { useEffect, useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// Where each visited screen was scrolled to, by its place in the history.
const positions = new Map<string, number>()

// The browser puts the scroll back before React has drawn the page it belongs
// to, so on the way back the old screen jumps for a moment. While this page is
// open it does so itself: each screen starts at its top, and coming back from a
// film returns to where the reader was.
export function useOwnScroll() {
  const { key } = useLocation()
  const navigationType = useNavigationType()

  useLayoutEffect(() => {
    history.scrollRestoration = 'manual'

    if (navigationType === 'POP') {
      window.scrollTo(0, positions.get(key) ?? 0)
    }

    return () => {
      history.scrollRestoration = 'auto'
    }
    // Only on arrival: between its own screens the page goes to the top.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const remember = () => positions.set(key, window.scrollY)

    window.addEventListener('scroll', remember, { passive: true })

    return () => window.removeEventListener('scroll', remember)
  }, [key])
}
