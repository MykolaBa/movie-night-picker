import type { WatchProvider } from '@/entities/movie/model'
import { IMAGE_URL } from '@/shared/api/tmdb'
import { useText } from '@/shared/i18n'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { toggleService, useMyServices } from './myServices'
import { useRegion } from './region'
import { getSearchLinks } from './searchLinks'

// Buttons the visitor marks their services with, those of their country.
export function ServicePicker({ providers }: { providers: WatchProvider[] }) {
  const text = useText()
  const mine = useMyServices()
  const searchOnly = getSearchLinks(useRegion(), '').map(({ name }) => ({
    id: name,
    name,
    logoPath: null,
  }))

  return (
    <div role="group" aria-label={text.services.title} className="flex flex-wrap gap-2">
      {[...providers, ...searchOnly].map(({ id, name, logoPath }) => {
        const isMine = mine.includes(id)

        return (
          <button
            key={id}
            type="button"
            aria-pressed={isMine}
            onClick={() => toggleService(id)}
            className={buttonStyles({ variant: isMine ? 'primary' : 'secondary' })}
          >
            {logoPath && (
              <img src={IMAGE_URL.thumb + logoPath} alt="" className="-ml-2 size-7 rounded-md" />
            )}
            {name}
          </button>
        )
      })}
    </div>
  )
}
