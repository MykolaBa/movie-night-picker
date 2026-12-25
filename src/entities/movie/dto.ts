import * as v from 'valibot'
import type {
  CastMember,
  Movie,
  MovieDetails,
  Video,
  WatchOptions,
  WatchProvider,
} from './model'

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
  original_title: text,
  original_language: text,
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

// Without a translation TMDB gives the title in the film's own language,
// which may be Thai or Japanese. English titles are left as they are.
function isUntranslated(raw: RawSummary) {
  return (
    raw.title === raw.original_title &&
    !['', 'en', 'uk'].includes(raw.original_language)
  )
}

const movie = v.pipe(
  v.object({ ...movieFields, genre_ids: list(v.number()) }),
  v.transform((raw): Movie & { isUntranslated: boolean } => ({
    ...toSummaryFields(raw),
    genreIds: raw.genre_ids,
    isUntranslated: isUntranslated(raw),
  })),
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
    iso_639_1: text,
    key: v.string(),
    name: text,
    site: v.string(),
    type: v.string(),
    official: v.optional(v.boolean(), false),
  }),
  v.transform(({ iso_639_1, ...raw }): Video => ({ ...raw, language: iso_639_1 })),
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

const provider = v.pipe(
  v.object({ provider_id: v.number(), provider_name: v.string(), logo_path: path }),
  v.transform(
    (raw): WatchProvider => ({
      id: raw.provider_id,
      name: raw.provider_name,
      logoPath: raw.logo_path,
    }),
  ),
)

// A service that both rents and sells a film is one entry.
function withoutRepeats(providers: WatchProvider[]) {
  return [...new Map(providers.map(item => [item.id, item])).values()]
}

// By country code: { UA: {…}, US: {…} }.
export const watchOptionsSchema = v.pipe(
  v.object({
    results: v.optional(
      v.record(
        v.string(),
        v.pipe(
          v.object({
            link: text,
            flatrate: list(provider),
            free: list(provider),
            ads: list(provider),
            rent: list(provider),
            buy: list(provider),
          }),
          v.transform(
            (raw): WatchOptions => ({
              url: raw.link,
              subscription: raw.flatrate,
              free: withoutRepeats([...raw.free, ...raw.ads]),
              rentOrBuy: withoutRepeats([...raw.rent, ...raw.buy]),
            }),
          ),
        ),
      ),
      {},
    ),
  }),
  v.transform(raw => raw.results),
)

// TMDB's kinds of release that are in cinemas: limited and general. The
// digital dates are left out: they are often missing or unconfirmed.
const CINEMA_RELEASES = [2, 3]

// Cinema premieres by country code: { UA: '2026-11-19' }.
export const premieresSchema = v.pipe(
  v.object({
    results: list(
      v.object({
        iso_3166_1: v.string(),
        release_dates: list(v.object({ type: v.number(), release_date: v.string() })),
      }),
    ),
  }),
  v.transform(raw =>
    Object.fromEntries(
      raw.results.map((country): [string, string | undefined] => [
        country.iso_3166_1,
        country.release_dates
          .filter(item => CINEMA_RELEASES.includes(item.type))
          .map(item => item.release_date.slice(0, 10))
          .sort()[0],
      ]),
    ),
  ),
)

export const watchServicesSchema = v.pipe(
  v.object({ results: list(provider) }),
  v.transform(raw => raw.results),
)

// Codes of the countries TMDB has services for.
export const watchRegionsSchema = v.pipe(
  v.object({ results: list(v.object({ iso_3166_1: v.string() })) }),
  v.transform(raw => raw.results.map(item => item.iso_3166_1)),
)

const translation = v.object({
  iso_639_1: text,
  data: v.optional(v.object({ title: text, overview: text, tagline: text }), {}),
})

export const movieDetailsSchema = v.pipe(
  v.object({
    ...movieFields,
    tagline: text,
    vote_count: score,
    runtime: v.optional(v.nullable(v.number()), null),
    genres: list(genre),
    credits: v.optional(v.object({ cast: list(castMember), crew: list(crewMember) }), {}),
    videos: v.optional(v.object({ results: list(video) }), {}),
    // Asked for only when the page is not in English.
    translations: v.optional(v.object({ translations: list(translation) }), {}),
  }),
  v.transform(
    (raw): MovieDetails => {
      // English stands in for whatever has not been translated.
      const english = raw.translations.translations.find(
        item => item.iso_639_1 === 'en',
      )?.data

      return {
        ...toSummaryFields(raw),
        title: (isUntranslated(raw) && english?.title) || raw.title,
        overview: raw.overview || english?.overview || '',
        tagline: raw.tagline || english?.tagline || '',
        votes: raw.vote_count,
        runtime: raw.runtime,
        genres: raw.genres,
        cast: raw.credits.cast,
        crew: raw.credits.crew,
        videos: raw.videos.results,
      }
    },
  ),
)
