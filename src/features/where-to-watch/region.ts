import { createStore, useStore } from '@/shared/lib/createStore'

const STORAGE_KEY = 'movie-night-picker:region'

// Where the visitor seems to be, going by the clock (Kyiv time means Ukraine,
// whatever language the browser is in) and then by the browser's language
// ("en" → US).
function guess() {
  try {
    if (/^Europe\/(Kyiv|Kiev)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) {
      return 'UA'
    }

    return new Intl.Locale(navigator.language).maximize().region ?? 'US'
  } catch {
    return 'US'
  }
}

function readSaved() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    return saved && /^[A-Z]{2}$/.test(saved) ? saved : null
  } catch {
    // Storage may be blocked.
    return null
  }
}

export const HOME_REGION = guess()

// The country films are looked up in: the visitor's choice or their own.
const region = createStore(readSaved() ?? HOME_REGION)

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
