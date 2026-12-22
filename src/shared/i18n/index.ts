import { en } from './en'
import type { Dictionary } from './en'
import { getLanguage, useLanguage } from './language'
import type { Language } from './language'
import { uk } from './uk'

export { getLanguage, LOCALES, setLanguage, useLanguage } from './language'
export type { Language } from './language'

const DICTIONARIES: Record<Language, Dictionary> = { en, uk }

export function getText(language: Language = getLanguage()) {
  return DICTIONARIES[language]
}

// The interface texts in the current language: `text.watchlist.pick`. The
// component renders again when the language changes.
export function useText() {
  return DICTIONARIES[useLanguage()]
}
