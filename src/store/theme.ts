import { useSyncExternalStore } from 'react'

export type Theme = 'dark' | 'light'

const STORAGE_KEY = 'movie-night-picker:theme'
const listeners = new Set<() => void>()

// index.html sets data-theme before the first paint; read it from there.
let theme: Theme =
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'

function subscribe(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export function toggleTheme() {
  theme = theme === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme

  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Storage may be blocked; the theme still applies until reload.
  }

  listeners.forEach(listener => listener())
}

export function useTheme() {
  return useSyncExternalStore(subscribe, () => theme)
}
