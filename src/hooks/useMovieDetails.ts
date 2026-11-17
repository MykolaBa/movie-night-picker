import { useQueries } from '@tanstack/react-query'
import { getMovie, shouldRetry } from '../api/tmdb'
import type { MovieDetails } from '../api/tmdb'

// Full details (runtime, genres…) for several films at once. Uses the same
// cache entries as the movie page, so films already opened cost nothing.
export function useMovieDetails(ids: number[]) {
  return useQueries({
    queries: ids.map(id => ({
      queryKey: ['movie', String(id)],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        getMovie(String(id), signal),
      staleTime: 5 * 60 * 1000,
      retry: shouldRetry,
    })),
    combine: results => {
      const byId = new Map<number, MovieDetails>()

      results.forEach(result => {
        if (result.data) {
          byId.set(result.data.id, result.data)
        }
      })

      return {
        byId,
        isComplete: results.every(result => !result.isPending),
      }
    },
  })
}
