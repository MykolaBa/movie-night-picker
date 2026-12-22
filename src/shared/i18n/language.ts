import { createStore, useStore } from '@/shared/lib/createStore'

export type Language = 'en' | 'uk'

// How dates and numbers are written in each language.
export const LOCALES: Record<Language, string> = { en: 'en-GB', uk: 'uk-UA' }

const STORAGE_KEY = 'movie-night-picker:language'

// The visitor's own choice, or else their browser's language.
function detect(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved === 'en' || saved === 'uk') {
      return saved
    }
  } catch {
    // Storage may be blocked; go by the browser.
  }

  return globalThis.navigator?.language?.startsWith('uk') ? 'uk' : 'en'
}

const language = createStore<Language>(
  typeof document === 'undefined' ? 'en' : detect(),
)

// Screen readers choose their voice by this, and browsers their hyphenation.
function applyToPage() {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = language.get()
  }
}

applyToPage()

language.subscribe(() => {
  applyToPage()

  try {
    localStorage.setItem(STORAGE_KEY, language.get())
  } catch {
    // The choice still holds until the page is closed.
  }
})

export const getLanguage = language.get
export const setLanguage = language.set

export function useLanguage() {
  return useStore(language)
}
