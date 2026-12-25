import { LOCALES, useLanguage } from '@/shared/i18n'

// Names of countries in the site's language, in its alphabetical order.
export function useCountryNames() {
  const locale = LOCALES[useLanguage()]
  const names = new Intl.DisplayNames([locale], { type: 'region' })

  return (codes: string[]) =>
    codes
      .map(code => ({ value: code, label: names.of(code) ?? code }))
      .sort((a, b) => a.label.localeCompare(b.label, locale))
}
