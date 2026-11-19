import { useInfiniteQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { discoverMovies, getNextPage, shouldRetry } from '@/entities/movie/api'
import type { DiscoverFilters, Movie } from '@/entities/movie/api'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { HeroVideo } from '@/pages/home/HeroVideo'
import { MovieGrid } from '@/widgets/movie-grid/MovieGrid'
import { Button } from '@/shared/ui/Button'
import { Container } from '@/shared/ui/Container'
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll'

const POPULAR: DiscoverFilters = { genre: '', year: '', sort: 'popular' }
const HERO_MOVIES = 6
const PAGE_SIZE = 20

export function HomePage() {
  const {
    data,
    error,
    isPending,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['movies', 'discover', POPULAR],
    queryFn: ({ pageParam, signal }) => discoverMovies(POPULAR, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: getNextPage,
    staleTime: 5 * 60 * 1000,
    retry: shouldRetry,
  })

  // TMDB sometimes repeats a movie on neighbouring pages.
  const movies = useMemo(() => {
    const unique = new Map<number, Movie>()

    data?.pages.forEach(page => {
      page.results.forEach(movie => unique.set(movie.id, movie))
    })

    return [...unique.values()]
  }, [data])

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
        <div className="h-[85svh] min-h-[32rem] animate-pulse bg-neutral-900" />
      )}

      {heroMovies.length > 0 && <HeroVideo movies={heroMovies} />}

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
