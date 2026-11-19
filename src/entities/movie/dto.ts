import * as v from 'valibot'
import type { CastMember, Movie, MovieDetails, Video } from './model'

// TMDB responses as they arrive, checked and turned into the app's model in
// one step. This is the only file that knows TMDB's field names. Fields
// TMDB sometimes leaves out or sends as null get a default instead of
// failing the whole response.

const text = v.optional(v.nullable(v.string(), ''), '')
const path = v.optional(v.nullable(v.string()), null)
const score = v.optional(v.nullable(v.number(), 0), 0)
const list = <T extends v.GenericSchema>(item: T) => v.optional(v.array(item), [])

const genre = v.object({ id: v.number(), name: v.string() })

const movieFields = {
  id: v.number(),
  title: v.string(),
  overview: text,
  poster_path: path,
  backdrop_path: path,
  release_date: text,
  vote_average: score,
}

type RawSummary = v.InferOutput<v.ObjectSchema<typeof movieFields, undefined>>

function toSummaryFields(raw: RawSummary) {
  return {
    id: raw.id,
    title: raw.title,
    overview: raw.overview,
    posterPath: raw.poster_path,
    backdropPath: raw.backdrop_path,
    releaseDate: raw.release_date,
    rating: raw.vote_average,
  }
}

const movie = v.pipe(
  v.object({ ...movieFields, genre_ids: list(v.number()) }),
  v.transform((raw): Movie => ({ ...toSummaryFields(raw), genreIds: raw.genre_ids })),
)

export const moviesPageSchema = v.pipe(
  v.object({
    page: v.number(),
    total_pages: v.number(),
    results: v.array(movie),
  }),
  v.transform(raw => ({ page: raw.page, totalPages: raw.total_pages, results: raw.results })),
)

const video = v.pipe(
  v.object({
    key: v.string(),
    name: text,
    site: v.string(),
    type: v.string(),
    official: v.optional(v.boolean(), false),
  }),
  v.transform((raw): Video => raw),
)

export const videosSchema = v.pipe(
  v.object({ results: list(video) }),
  v.transform(raw => raw.results),
)

export const genresSchema = v.pipe(
  v.object({ genres: list(genre) }),
  v.transform(raw => raw.genres),
)

const castMember = v.pipe(
  v.object({
    id: v.number(),
    name: v.string(),
    character: text,
    profile_path: path,
  }),
  v.transform(
    (raw): CastMember => ({
      id: raw.id,
      name: raw.name,
      character: raw.character,
      profilePath: raw.profile_path,
    }),
  ),
)

const crewMember = v.object({ id: v.number(), name: v.string(), job: text })

export const movieDetailsSchema = v.pipe(
  v.object({
    ...movieFields,
    tagline: text,
    runtime: v.optional(v.nullable(v.number()), null),
    genres: list(genre),
    credits: v.optional(v.object({ cast: list(castMember), crew: list(crewMember) }), {}),
    videos: v.optional(v.object({ results: list(video) }), {}),
  }),
  v.transform(
    (raw): MovieDetails => ({
      ...toSummaryFields(raw),
      tagline: raw.tagline,
      runtime: raw.runtime,
      genres: raw.genres,
      cast: raw.credits.cast,
      crew: raw.credits.crew,
      videos: raw.videos.results,
    }),
  ),
)
