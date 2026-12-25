import { useQuery } from '@tanstack/react-query'
import type { MovieSummary } from '@/entities/movie/model'
import { movieQueries } from '@/entities/movie/queries'
import { useText } from '@/shared/i18n'
import { CheckIcon, ExternalIcon } from '@/shared/ui/icons'
import { useMyServices } from './myServices'
import { useRegion } from './region'
import { getSearchLinks } from './searchLinks'
import { getWatchStatus } from './services'

const TODAY = new Date().toISOString().slice(0, 10)

// A line under a film's card: how to watch it with the visitor's services.
// Nothing until they have marked any, so others load no data for it.
export function WatchStatusLine({ movie }: { movie: MovieSummary }) {
  const text = useText()
  const region = useRegion()
  const mine = useMyServices()
  const { data } = useQuery({
    ...movieQueries.watchOptions(movie.id),
    enabled: mine.length > 0,
  })

  if (mine.length === 0) {
    return null
  }

  const status = getWatchStatus(data?.[region], mine)
  const names = status?.providers.map(provider => provider.name).join(', ')
  // Not for films on the visitor's services, nor before their premiere.
  const links =
    !data || status?.kind === 'mine' || movie.releaseDate > TODAY
      ? []
      : getSearchLinks(region, movie.title).filter(link => mine.includes(link.name))

  return (
    // As tall as one line from the start, so the cards below do not jump.
    <div className="flex min-h-6 flex-wrap items-center gap-x-4 px-1 text-sm text-muted">
      {status?.kind === 'mine' && (
        <p className="flex min-w-0 items-center gap-1.5 font-medium text-accent">
          <CheckIcon className="shrink-0" />
          {text.services.mine(names ?? '')}
        </p>
      )}
      {status?.kind === 'other' && (
        <p className="max-w-full truncate">{text.services.other(names ?? '')}</p>
      )}
      {status?.kind === 'paid' && <p>{text.watch.rentOrBuy}</p>}

      {links.map(link => (
        <a
          key={link.name}
          href={link.url}
          target="_blank"
          rel="noreferrer"
          aria-label={text.services.searchFilm(movie.title, link.name)}
          className="inline-flex min-h-6 items-center gap-1 underline underline-offset-2 transition hover:text-ink"
        >
          {text.services.search(link.name)}
          <ExternalIcon />
        </a>
      ))}
    </div>
  )
}
