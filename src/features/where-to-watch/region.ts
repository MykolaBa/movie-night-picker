import { createStore, useStore } from '@/shared/lib/createStore'

const STORAGE_KEY = 'movie-night-picker:region'

// The country films are looked up in: the visitor's choice, or a guess from
// the clock (Kyiv time means Ukraine, whatever language the browser is in)
// and then from the browser's language ("en" → US).
function detect() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved && /^[A-Z]{2}$/.test(saved)) {
      return saved
    }
  } catch {
    // Storage may be blocked; guess.
  }

  try {
    if (/^Europe\/(Kyiv|Kiev)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) {
      return 'UA'
    }

    return new Intl.Locale(navigator.language).maximize().region ?? 'US'
  } catch {
    return 'US'
  }
}

const region = createStore(detect())

region.subscribe(() => {
  try {
    localStorage.setItem(STORAGE_KEY, region.get())
  } catch {
    // The choice still holds until the page is closed.
  }
})

export const setRegion = region.set

export function useRegion() {
  return useStore(region)
}
