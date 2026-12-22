import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { movieQueries } from '@/entities/movie/queries'
import { useLanguage } from '@/shared/i18n'
import { pickVideoKeys } from './pickVideoKeys'
import type { VideoPreference } from './pickVideoKeys'

// Picks a YouTube video for a movie and moves on to the next candidate
// when the current one refuses to play.
export function useMovieVideo(movieId: number, prefer: VideoPreference) {
  const language = useLanguage()
  const [failed, setFailed] = useState({ movieId, count: 0 })

  const { data: videos } = useQuery(movieQueries.videos(movieId))

  const keys = pickVideoKeys(videos ?? [], prefer, language)
  // Failures of a previous movie do not count against the current one.
  const failedCount = failed.movieId === movieId ? failed.count : 0

  return {
    videoKey: keys[failedCount] as string | undefined,
    skipVideo: () => setFailed({ movieId, count: failedCount + 1 }),
  }
}
