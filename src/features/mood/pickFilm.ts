import type { QueryClient } from '@tanstack/react-query'
import { movieQueries } from '@/entities/movie/queries'
import { NotFoundError } from '@/shared/api/tmdb'
import { fitsTime, getCriteria } from './moods'
import type { Mood, Time } from './moods'

function shuffle<T>(items: T[]) {
  return items
    .map(item => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item)
}

// A random film for the mood that fits the time, or null when there is none.
// Films already seen come up again only once everything else has.
export async function pickFilm(
  queryClient: QueryClient,
  mood: Mood,
  time: Time,
  seen: string[],
): Promise<string | null> {
  const pool = await queryClient.ensureQueryData(
    movieQueries.suggestions(getCriteria(mood, time)),
  )
  const isSeen = (id: number) => seen.includes(String(id))
  const candidates = [
    ...shuffle(pool.filter(id => !isSeen(id))),
    ...shuffle(pool.filter(isSeen)),
  ]

  for (const id of candidates) {
    try {
      const { runtime } = await queryClient.ensureQueryData(movieQueries.detail(id))

      if (fitsTime(runtime, time)) {
        return String(id)
      }
    } catch (error) {
      // Removed from TMDB since the list was made.
      if (!(error instanceof NotFoundError)) {
        throw error
      }
    }
  }

  return null
}
