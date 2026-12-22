import { useQuery } from '@tanstack/react-query'
import type { WatchProvider } from '@/entities/movie/model'
import { movieQueries } from '@/entities/movie/queries'
import { IMAGE_URL } from '@/shared/api/tmdb'
import { LOCALES, useLanguage, useText } from '@/shared/i18n'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { Dropdown } from '@/shared/ui/Dropdown'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { ExternalIcon } from '@/shared/ui/icons'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { HOME_REGION, setRegion, useRegion } from './region'
import { getSearchLinks } from './searchLinks'

interface Props {
  movieId: number
  title: string
}

// Where the film can be watched legally in the visitor's country. TMDB names
// the services but gives one address for all of them: its own page, where
// each service links straight to the film.
export function WhereToWatch({ movieId, title }: Props) {
  const text = useText()
  const language = useLanguage()
  const region = useRegion()
  const { data, error, isPending, refetch } = useQuery(
    movieQueries.watchOptions(movieId),
  )

  const names = new Intl.DisplayNames([LOCALES[language]], { type: 'region' })
  // Countries that have the film, and always the visitor's own: without it
  // there would be no way back after looking at another one.
  const regions = [...new Set([HOME_REGION, region, ...Object.keys(data ?? {})])]
    .map(code => ({ value: code, label: names.of(code) ?? code }))
    .sort((a, b) => a.label.localeCompare(b.label, LOCALES[language]))

  const options = data?.[region]
  const groups = options
    ? [
        { label: text.watch.subscription, providers: options.subscription },
        { label: text.watch.free, providers: options.free },
        { label: text.watch.rentOrBuy, providers: options.rentOrBuy },
      ].filter(group => group.providers.length > 0)
    : []
  const searchLinks = getSearchLinks(region, title)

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

        {options && groups.length > 0 && (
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

        {data && groups.length === 0 && (
          <p className="text-muted text-pretty">{text.watch.none}</p>
        )}

        {data && searchLinks.length > 0 && (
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

        {data && (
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
