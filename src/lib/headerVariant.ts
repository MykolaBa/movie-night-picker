// TEMPORARY preview switch for comparing two header designs.
// Open the site with ?header=island to try the floating "island" header and
// with ?header=bar to return to the regular one. The choice lasts for the
// browser tab. Delete this file and the island branch in Header.tsx once a
// design is chosen.
export type HeaderVariant = 'bar' | 'island'

const STORAGE_KEY = 'movie-night-picker:header'

function readVariant(): HeaderVariant {
  try {
    const requested = new URLSearchParams(window.location.search).get('header')

    if (requested === 'island' || requested === 'bar') {
      sessionStorage.setItem(STORAGE_KEY, requested)
    }

    return sessionStorage.getItem(STORAGE_KEY) === 'island' ? 'island' : 'bar'
  } catch {
    return 'bar'
  }
}

export const HEADER_VARIANT = readVariant()
