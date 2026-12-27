import { RegionMenu } from '@/features/where-to-watch/RegionMenu'
import { ServicePicker } from '@/features/where-to-watch/ServicePicker'
import { useServicesHere } from '@/features/where-to-watch/useServicesHere'
import { LOCALES, useLanguage, useText } from '@/shared/i18n'

// Which services "On my services" means: the same choice as on the home page.
export function ServicesChoice() {
  const text = useText()
  const listNames = new Intl.ListFormat(LOCALES[useLanguage()])
  const { providers, ids, searchNames } = useServicesHere()
  const notes = [
    ids.length > 0 && text.evening.servicesFirst,
    searchNames.length > 0 && text.services.searchNote(listNames.format(searchNames)),
  ].filter(Boolean)

  return (
    <div className="space-y-4">
      <RegionMenu />
      <ServicePicker providers={providers} />
      <p className="max-w-[60ch] text-pretty text-sm text-muted">
        {notes.join(' ') || text.evening.noServices}
      </p>
    </div>
  )
}
