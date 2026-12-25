import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { DEFAULT_FILTERS } from '@/entities/movie/model'
import type { MovieSummary } from '@/entities/movie/model'
import { movieQueries, useMovieFeed } from '@/entities/movie/queries'
import { PickerReel } from '@/features/watchlist/PickerReel'
import { useMyServices } from '@/features/where-to-watch/myServices'
import { useRegion } from '@/features/where-to-watch/region'
import { RegionMenu } from '@/features/where-to-watch/RegionMenu'
import { getSearchLinks } from '@/features/where-to-watch/searchLinks'
import { ServicePicker } from '@/features/where-to-watch/ServicePicker'
import { pickKnown } from '@/features/where-to-watch/services'
import { LOCALES, useLanguage, useText } from '@/shared/i18n'
import { Button } from '@/shared/ui/Button'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { ShuffleIcon } from '@/shared/ui/icons'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { MovieGrid } from '@/widgets/movie-grid/MovieGrid'

// Two rows of the widest grid.
const STEP = 6
// "Pick for me" chooses among this many of the most popular.
const REEL_FILMS = 20
const REEL_MIN_RATING = 6.5

// The visitor marks the services they have, and gets the films to watch there
// right now. Marked services also show on every card and on film pages.
export function MyServices() {
  const text = useText()
  const region = useRegion()
  const mine = useMyServices()
  const listNames = new Intl.ListFormat(LOCALES[useLanguage()])
  const { data: services = [] } = useQuery(movieQueries.watchServices(region))
  const providers = pickKnown(services)
  const searchNames = getSearchLinks(region, '')
    .map(link => link.name)
    .filter(name => mine.includes(name))
  // Services marked in another country do not count in this one.
  const ids = providers.map(provider => provider.id).filter(id => mine.includes(id))

  return (
    <section className="mb-14">
      <div className="flex flex-wrap items-end justify-between gap-x-6">
        <SectionHeading eyebrow={text.services.eyebrow} title={text.services.title} />
        <div className="mb-6">
          <RegionMenu />
        </div>
      </div>

      <ServicePicker providers={providers} />

      <p className="mt-4 max-w-[60ch] text-sm text-muted text-pretty">
        {searchNames.length > 0
          ? text.services.searchNote(listNames.format(searchNames))
          : text.services.note}
      </p>

      {ids.length > 0 && <ReadyToWatch services={{ ids, region }} />}
    </section>
  )
}

function ReadyToWatch({ services }: { services: { ids: number[]; region: string } }) {
  const text = useText()
  const [limit, setLimit] = useState(STEP)
  // The films on the reel, while it is open.
  const [reel, setReel] = useState<MovieSummary[] | null>(null)
  const { movies, error, isPending, isPlaceholderData, hasNextPage, fetchNextPage, refetch } =
    useMovieFeed(movieQueries.discover({ ...DEFAULT_FILTERS, services }), true)
  const wellRated = movies.filter(movie => movie.rating >= REEL_MIN_RATING).slice(0, REEL_FILMS)

  const showMore = () => {
    setLimit(limit + STEP)

    if (movies.length < limit + STEP && hasNextPage) {
      void fetchNextPage()
    }
  }

  return (
    <div className="mt-8">
      {error && <ErrorMessage error={error} onRetry={() => refetch()} />}

      {!error && !isPending && movies.length === 0 && (
        <p className="text-muted">{text.services.empty}</p>
      )}

      <MovieGrid
        movies={movies.slice(0, limit)}
        skeletons={isPending ? STEP : 0}
        dimmed={isPlaceholderData}
      />

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {wellRated.length > 1 && (
          <Button onClick={() => setReel(wellRated)}>
            <ShuffleIcon />
            {text.watchlist.pick}
          </Button>
        )}
        {(movies.length > limit || hasNextPage) && (
          <Button variant="secondary" onClick={showMore}>
            {text.home.loadMore}
          </Button>
        )}
      </div>

      {reel && <PickerReel movies={reel} onClose={() => setReel(null)} />}
    </div>
  )
}
