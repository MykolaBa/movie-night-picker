import { useCallback, useMemo, useState } from 'react'
import { DEFAULT_FILTERS } from '@/entities/movie/model'
import { movieQueries, useMovieFeed } from '@/entities/movie/queries'
import { EndingLinks } from '@/features/evening/EndingLinks'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { HERO_HEIGHT, HeroVideo } from '@/pages/home/HeroVideo'
import { MyServices } from '@/pages/home/MyServices'
import { MovieGrid } from '@/widgets/movie-grid/MovieGrid'
import { Button } from '@/shared/ui/Button'
import { Container } from '@/shared/ui/Container'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll'
import { usePageTitle } from '@/shared/hooks/usePageTitle'
import { isNonEmpty } from '@/shared/lib/nonEmpty'
import { useText } from '@/shared/i18n'

const HERO_MOVIES = 6
const PAGE_SIZE = 20

export function HomePage() {
  const text = useText()
  usePageTitle()

  const {
    movies,
    error,
    isPending,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useMovieFeed(movieQueries.discover(DEFAULT_FILTERS), true)

  // The banner is what people see first, so the cards below give it the whole
  // connection until its picture has arrived.
  const [hasBanner, setHasBanner] = useState(false)
  const showBanner = useCallback(() => setHasBanner(true), [])

  const heroMovies = useMemo(
    () => movies.filter(movie => movie.backdropPath).slice(0, HERO_MOVIES),
    [movies],
  )

  const sentinelRef = useInfiniteScroll(
    fetchNextPage,
    hasNextPage && !isFetchingNextPage && !error,
  )

  return (
    <>
      {isPending && (
        <div className="animate-pulse bg-neutral-900" style={{ height: HERO_HEIGHT }} />
      )}

      {isNonEmpty(heroMovies) && <HeroVideo movies={heroMovies} onReady={showBanner} />}

      <Container className="py-10">
        <section className="mb-14">
          <SectionHeading eyebrow={text.evening.eyebrow} title={text.evening.afterQuestion} />
          <EndingLinks />
        </section>

        <MyServices />

        <SectionHeading eyebrow={text.home.popularEyebrow} title={text.home.popular} />

        {isPending && <MovieGrid movies={[]} skeletons={PAGE_SIZE} />}

        {movies.length > 0 && (
          <MovieGrid
            movies={movies}
            skeletons={isFetchingNextPage ? 6 : 0}
            numbered
            holdImages={isNonEmpty(heroMovies) && !hasBanner}
          />
        )}

        {error && (
          <div className="mt-8">
            <ErrorMessage
              error={error}
              onRetry={() => (movies.length > 0 ? fetchNextPage() : refetch())}
            />
          </div>
        )}

        <div ref={sentinelRef} className="flex justify-center pt-10">
          {hasNextPage && !isFetchingNextPage && !error && (
            <Button variant="secondary" onClick={() => fetchNextPage()}>
              {text.home.loadMore}
            </Button>
          )}
        </div>
      </Container>
    </>
  )
}
