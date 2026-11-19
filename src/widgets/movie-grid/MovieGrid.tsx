import type { MovieSummary } from '@/features/watchlist/store'
import { MovieCard, MovieCardSkeleton } from '@/entities/movie/ui/MovieCard'

interface Props {
  movies: MovieSummary[]
  // Number of placeholder cards to append while a page is loading.
  skeletons?: number
  dimmed?: boolean
  // Number the frames like reels.
  numbered?: boolean
}

export function MovieGrid({
  movies,
  skeletons = 0,
  dimmed = false,
  numbered = false,
}: Props) {
  return (
    <div
      aria-busy={skeletons > 0}
      className={`grid grid-cols-1 gap-x-6 gap-y-10 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${
        dimmed ? 'opacity-50' : ''
      }`}
    >
      {movies.map((movie, index) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          index={numbered ? index : undefined}
        />
      ))}

      {Array.from({ length: skeletons }, (_, index) => (
        <MovieCardSkeleton key={`skeleton-${index}`} />
      ))}
    </div>
  )
}
