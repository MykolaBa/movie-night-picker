import { useQuery } from '@tanstack/react-query'
import type { WatchProvider } from '@/entities/movie/model'
import { movieQueries } from '@/entities/movie/queries'
import { IMAGE_URL } from '@/shared/api/tmdb'
import { LOCALES, useLanguage, useText } from '@/shared/i18n'
import { formatDay } from '@/shared/lib/format'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { Dropdown } from '@/shared/ui/Dropdown'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { ExternalIcon } from '@/shared/ui/icons'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { HOME_REGION, setRegion, useRegion } from './region'
import { getReleaseState } from './release'
import { getSearchLinks } from './searchLinks'

// How many other countries to name when this one does not have the film.
const NAMED_COUNTRIES = 5
const TODAY = new Date().toISOString().slice(0, 10)

interface Props {
  movieId: number
  title: string
  // First release anywhere.
  releaseDate: string
}

// Where the film can be watched legally in the visitor's country. TMDB names
// the services but gives one address for all of them: its own page, where
// each service links straight to the film.
export function WhereToWatch({ movieId, title, releaseDate }: Props) {
  const text = useText()
  const language = useLanguage()
  const region = useRegion()
  const { data, error, isPending: isLoadingOptions, refetch } = useQuery(
    movieQueries.watchOptions(movieId),
  )
  // Without the dates the block still works, so their failure is not shown.
  const { data: dates, isPending: isLoadingDates } = useQuery(
    movieQueries.releaseDates(movieId),
  )
  const isPending = isLoadingOptions || isLoadingDates

  const { data: allRegions = [] } = useQuery(movieQueries.watchRegions())

  const names = new Intl.DisplayNames([LOCALES[language]], { type: 'region' })
  const byName = (codes: string[]) =>
    codes
      .map(code => ({ value: code, label: names.of(code) ?? code }))
      .sort((a, b) => a.label.localeCompare(b.label, LOCALES[language]))

  // Every country, for every film: a menu that listed only those with the film
  // would change as people choose from it. (The first two are there in case
  // the list has not loaded.)
  const regions = byName([...new Set([HOME_REGION, region, ...allRegions])])

  const options = data?.[region]
  const groups = options
    ? [
        { label: text.watch.subscription, providers: options.subscription },
        { label: text.watch.free, providers: options.free },
        { label: text.watch.rentOrBuy, providers: options.rentOrBuy },
      ].filter(group => group.providers.length > 0)
    : []
  const elsewhere = byName(Object.keys(data ?? {})).map(item => item.label)
  const release = getReleaseState(
    dates?.[region],
    releaseDate,
    TODAY,
  )
  // Services do not have a film that is still in cinemas, so there is no point
  // in searching them.
  const isTooEarly = release.isNew && groups.length === 0
  const searchLinks = isTooEarly ? [] : getSearchLinks(region, title)
  const releases = [
    release.cinema && {
      label: text.watch.cinema,
      value: release.cinema.isUpcoming
        ? text.watch.from(formatDay(release.cinema.date))
        : text.watch.since(formatDay(release.cinema.date)),
    },
    release.home
      ? { label: text.watch.home, value: text.watch.from(formatDay(release.home)) }
      : undefined,
  ].filter(item => item !== undefined)

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-x-6">
        <SectionHeading eyebrow={text.watch.eyebrow} title={text.watch.title} />
        <div className="mb-6">
          <Dropdown
            label={text.watch.country}
            value={region}
            onChange={setRegion}
            options={regions}
          />
        </div>
      </div>

      {/* Tall enough for the usual answer, so the page does not jump. */}
      <div className="min-h-44 border-t border-line pt-6" aria-busy={isPending}>
        {isPending && <div className="h-12 w-56 animate-pulse rounded-xl bg-raised" />}

        {error && <ErrorMessage error={error} onRetry={() => refetch()} />}

        {!isPending && releases.length > 0 && (
          <dl className="mb-6 space-y-4">
            {releases.map(item => (
              <div key={item.label} className="grid gap-1 sm:grid-cols-[12rem_1fr] sm:items-baseline sm:gap-3">
                <dt className="type-label text-muted">{item.label}</dt>
                <dd className="text-lg font-medium">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {!isPending && options && groups.length > 0 && (
          <dl className="space-y-6">
            {groups.map(group => (
              <div key={group.label} className="grid gap-3 sm:grid-cols-[12rem_1fr] sm:items-center">
                <dt className="type-label text-muted">{group.label}</dt>
                <dd className="flex flex-wrap gap-2">
                  {group.providers.map(provider => (
                    <ProviderLink key={provider.id} provider={provider} url={options.url} />
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {!isPending && data && groups.length === 0 && releases.length === 0 && (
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

        {!isPending && data && (!isTooEarly || releases.length === 0) && (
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

function ProviderLink({ provider, url }: { provider: WatchProvider; url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="flex h-12 items-center gap-3 rounded-xl bg-surface pl-1.5 pr-4 text-sm font-medium ring-1 ring-line transition hover:ring-accent"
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
    </a>
  )
}
