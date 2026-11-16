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
      className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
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
