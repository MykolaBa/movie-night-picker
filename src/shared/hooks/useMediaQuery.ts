import { useSyncExternalStore } from 'react'

// Whether a CSS media query matches, kept up to date as it changes.
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    onChange => {
      const media = window.matchMedia(query)

      media.addEventListener('change', onChange)

      return () => media.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
  )
}

// The viewer asked the system for less animation.
export function usePrefersReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}

// A real mouse or trackpad. Touch screens fire mouse events on tap too,
// so hover effects check this first.
export function useCanHover() {
  return useMediaQuery('(hover: hover) and (pointer: fine)')
}
