import { createStore, useStore } from '@/shared/lib/createStore'

export type Theme = 'dark' | 'light'

const STORAGE_KEY = 'movie-night-picker:theme'

// index.html sets data-theme before the first paint; start from there.
const theme = createStore<Theme>(
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
)

theme.subscribe(() => {
  document.documentElement.dataset.theme = theme.get()

  try {
    localStorage.setItem(STORAGE_KEY, theme.get())
  } catch {
    // Storage may be blocked; the theme still applies until reload.
  }
})

export function toggleTheme() {
  theme.set(current => (current === 'dark' ? 'light' : 'dark'))
}

export function useTheme() {
  return useStore(theme)
}
