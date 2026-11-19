import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getMovieVideos, pickVideoKeys, shouldRetry } from '@/entities/movie/api'

// Picks a YouTube video for a movie and moves on to the next candidate
// when the current one refuses to play.
export function useMovieVideo(movieId: number, prefer: 'trailer' | 'clip') {
  const [failed, setFailed] = useState({ movieId, count: 0 })

  const { data: videos } = useQuery({
    queryKey: ['videos', movieId],
    queryFn: ({ signal }) => getMovieVideos(movieId, signal),
    staleTime: Infinity,
    retry: shouldRetry,
  })

  const keys = pickVideoKeys(videos ?? [], prefer)
  // Failures of a previous movie do not count against the current one.
  const failedCount = failed.movieId === movieId ? failed.count : 0

  return {
    videoKey: keys[failedCount] as string | undefined,
    skipVideo: () => setFailed({ movieId, count: failedCount + 1 }),
  }
}
