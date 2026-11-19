import * as v from 'valibot'
import type { MovieSummary } from '@/entities/movie/model'

const savedMovie = v.object({
  id: v.number(),
  title: v.string(),
  overview: v.string(),
  posterPath: v.nullable(v.string()),
  backdropPath: v.nullable(v.string()),
  releaseDate: v.string(),
  rating: v.number(),
})

// Lists saved before the model moved to camelCase used TMDB's field names.
const legacyMovie = v.pipe(
  v.object({
    id: v.number(),
    title: v.string(),
    overview: v.optional(v.string(), ''),
    poster_path: v.nullable(v.string()),
    backdrop_path: v.nullable(v.string()),
    release_date: v.optional(v.string(), ''),
    vote_average: v.optional(v.number(), 0),
  }),
  v.transform(
    (raw): MovieSummary => ({
      id: raw.id,
      title: raw.title,
      overview: raw.overview,
      posterPath: raw.poster_path,
      backdropPath: raw.backdrop_path,
      releaseDate: raw.release_date,
      rating: raw.vote_average,
    }),
  ),
)

const storedMovie = v.union([savedMovie, legacyMovie])

// Storage is outside the app's control (old versions, other tabs, manual
// edits). Each film is checked on its own, so one broken entry does not
// cost the whole list.
export function parseFavorites(json: string | null): MovieSummary[] {
  try {
    const parsed: unknown = JSON.parse(json ?? '[]')

    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.flatMap(item => {
      const result = v.safeParse(storedMovie, item)

      return result.success ? [result.output] : []
    })
  } catch {
    return []
  }
}
