import { useQuery } from '@tanstack/react-query'
import type { WatchProvider } from '@/entities/movie/model'
import { movieQueries } from '@/entities/movie/queries'
import { IMAGE_URL } from '@/shared/api/tmdb'
import { useText } from '@/shared/i18n'
import { formatDay } from '@/shared/lib/format'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { CheckIcon, ExternalIcon } from '@/shared/ui/icons'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { getPremiere } from './premiere'
import { useMyServices } from './myServices'
import { useRegion } from './region'
import { RegionMenu } from './RegionMenu'
import { getSearchLinks } from './searchLinks'
import { useCountryNames } from './useCountryNames'

// How many other countries to name when this one does not have the film.
const NAMED_COUNTRIES = 5
const TODAY = new Date().toISOString().slice(0, 10)

interface Props {
  movieId: number
  title: string
}

// Where the film can be watched legally in the visitor's country. TMDB names
// the services but gives one address for all of them: its own page, where
// each service links straight to the film.
export function WhereToWatch({ movieId, title }: Props) {
  const text = useText()
  const region = useRegion()
  const { data, error, isPending: isLoadingOptions, refetch } = useQuery(
    movieQueries.watchOptions(movieId),
  )
  // Without premieres the block still works, so their failure is not shown.
  const { data: premieres, isPending: isLoadingPremieres } = useQuery(
    movieQueries.premieres(movieId),
  )
  const isPending = isLoadingOptions || isLoadingPremieres

  const byName = useCountryNames()
  const mine = useMyServices()

  const options = data?.[region]
  const groups = options
    ? [
        { label: text.watch.subscription, providers: options.subscription, isIncluded: true },
        { label: text.watch.free, providers: options.free, isIncluded: true },
        { label: text.watch.rentOrBuy, providers: options.rentOrBuy, isIncluded: false },
      ].filter(group => group.providers.length > 0)
    : []
  const elsewhere = byName(Object.keys(data ?? {})).map(item => item.label)
  const premiere = getPremiere(premieres?.[region], TODAY)
  const isUnknown = groups.length === 0 && !premiere
  // No service has a film before its premiere.
  const searchLinks = premiere?.isUpcoming ? [] : getSearchLinks(region, title)

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-x-6">
        <SectionHeading eyebrow={text.watch.eyebrow} title={text.watch.title} />
        <div className="mb-6">
          <RegionMenu />
        </div>
      </div>

      {/* Tall enough for the usual answer, so the page does not jump. */}
      <div className="min-h-44 border-t border-line pt-6" aria-busy={isPending}>
        {isPending && <div className="h-12 w-56 animate-pulse rounded-xl bg-raised" />}

        {error && <ErrorMessage error={error} onRetry={() => refetch()} />}

        {!isPending && premiere && (
          <dl className="mb-6 grid gap-1 sm:grid-cols-[12rem_1fr] sm:items-baseline sm:gap-3">
            <dt className="type-label text-muted">{text.watch.premiere}</dt>
            <dd className="text-lg font-medium">{formatDay(premiere.date)}</dd>
          </dl>
        )}

        {!isPending && options && groups.length > 0 && (
          <dl className="space-y-6">
            {groups.map(group => (
              <div key={group.label} className="grid gap-3 sm:grid-cols-[12rem_1fr] sm:items-center">
                <dt className="type-label text-muted">{group.label}</dt>
                <dd className="flex flex-wrap gap-2">
                  {group.providers.map(provider => (
                    <ProviderLink
                      key={provider.id}
                      provider={provider}
                      url={options.url}
                      isMine={group.isIncluded && mine.includes(provider.id)}
                    />
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {!isPending && data && isUnknown && (
          <p className="max-w-[60ch] text-muted text-pretty">
            {elsewhere.length > 0
              ? text.watch.elsewhere(
                  elsewhere.slice(0, NAMED_COUNTRIES).join(', '),
                  Math.max(0, elsewhere.length - NAMED_COUNTRIES),
                )
              : text.watch.nowhere}
          </p>
        )}

        {!isPending && data && searchLinks.length > 0 && (
          <div className="mt-6 grid gap-3 sm:grid-cols-[12rem_1fr] sm:items-center">
            <p className="type-label text-muted">{text.watch.search}</p>
            <div className="flex flex-wrap gap-2">
              {searchLinks.map(link => (
                <a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonStyles({ variant: 'secondary', shape: 'rounded' })}
                >
                  {link.name}
                  <ExternalIcon className="text-muted" />
                </a>
              ))}
            </div>
          </div>
        )}

        {!isPending && data && (groups.length > 0 || isUnknown) && (
          <p className="mt-6 max-w-[60ch] text-xs text-muted text-pretty">
            {groups.length > 0 && <>{text.watch.via} </>}
            {text.watch.source}{' '}
            <a
              href="https://www.justwatch.com"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 transition hover:text-ink"
            >
              JustWatch
            </a>
            .
          </p>
        )}
      </div>
    </section>
  )
}

interface ProviderLinkProps {
  provider: WatchProvider
  url: string
  // One of the services the visitor has marked.
  isMine: boolean
}

function ProviderLink({ provider, url, isMine }: ProviderLinkProps) {
  const text = useText()

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={`flex h-12 items-center gap-3 rounded-xl bg-surface pl-1.5 pr-4 text-sm font-medium ring-1 transition hover:ring-accent ${isMine ? 'ring-accent' : 'ring-line'}`}
    >
      {provider.logoPath && (
        <img
          src={IMAGE_URL.thumb + provider.logoPath}
          alt=""
          loading="lazy"
          className="size-9 rounded-lg"
        />
      )}
      {provider.name}
      {isMine && (
        <span className="flex items-center gap-1 text-accent">
          <CheckIcon />
          {text.services.yours}
        </span>
      )}
    </a>
  )
}
