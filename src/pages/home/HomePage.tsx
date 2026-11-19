import { useMemo } from 'react'
import { DEFAULT_FILTERS } from '@/entities/movie/model'
import { movieQueries, useMovieFeed } from '@/entities/movie/queries'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { HERO_HEIGHT, HeroVideo } from '@/pages/home/HeroVideo'
import { MovieGrid } from '@/widgets/movie-grid/MovieGrid'
import { Button } from '@/shared/ui/Button'
import { Container } from '@/shared/ui/Container'
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll'
import { isNonEmpty } from '@/shared/lib/nonEmpty'

const HERO_MOVIES = 6
const PAGE_SIZE = 20

export function HomePage() {
  const {
    movies,
    error,
    isPending,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useMovieFeed(movieQueries.discover(DEFAULT_FILTERS))

  const heroMovies = useMemo(
    () => movies.filter(movie => movie.backdrop_path).slice(0, HERO_MOVIES),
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

      {isNonEmpty(heroMovies) && <HeroVideo movies={heroMovies} />}

      <Container className="py-10">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
          Reel 01 — Tonight's programme
        </p>
        <h2 className="mb-8 mt-2 font-display text-4xl tracking-[0.03em] sm:text-5xl">
          Popular right now
        </h2>

        {isPending && <MovieGrid movies={[]} skeletons={PAGE_SIZE} />}

        {movies.length > 0 && (
          <MovieGrid
            movies={movies}
            skeletons={isFetchingNextPage ? 6 : 0}
            numbered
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
              Load more
            </Button>
          )}
        </div>
      </Container>
    </>
  )
}
