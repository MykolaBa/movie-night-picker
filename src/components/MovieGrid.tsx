import type { MovieSummary } from '../store/favorites'
import { MovieCard, MovieCardSkeleton } from './MovieCard'

interface Props {
  movies: MovieSummary[]
  // Number of placeholder cards to append while a page is loading.
  skeletons?: number
  dimmed?: boolean
}

export function MovieGrid({ movies, skeletons = 0, dimmed = false }: Props) {
  return (
    <div
      aria-busy={skeletons > 0}
      className={`grid grid-cols-2 gap-x-4 gap-y-8 transition-opacity sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 ${
        dimmed ? 'opacity-50' : ''
      }`}
    >
      {movies.map(movie => (
        <MovieCard key={movie.id} movie={movie} />
      ))}

      {Array.from({ length: skeletons }, (_, index) => (
        <MovieCardSkeleton key={`skeleton-${index}`} />
      ))}
    </div>
  )
}
