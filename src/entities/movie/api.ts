import { request } from '@/shared/api/tmdb'
import { getLanguage } from '@/shared/i18n'
import {
  genresSchema,
  movieDetailsSchema,
  moviesPageSchema,
  premieresSchema,
  videosSchema,
  watchOptionsSchema,
  watchRegionsSchema,
  watchServicesSchema,
} from './dto'
import type {
  DiscoverFilters,
  MoviesPage,
  Services,
  Suggestion,
  SuggestionCriteria,
} from './model'

// TMDB never serves pages beyond 500, whatever totalPages says.
const MAX_PAGE = 500

// Suggestions come from this many pages of the best known matches.
const SUGGESTION_PAGES = 2
// Newer films are mostly still in cinemas only, no use for a night at home.
const HOME_RELEASE_DAYS = 90

export function getNextPage(lastPage: MoviesPage) {
  const lastAvailable = Math.min(lastPage.totalPages, MAX_PAGE)

  return lastPage.page < lastAvailable ? lastPage.page + 1 : undefined
}

// A page of films. Those TMDB has no translation for get their English title
// from a second request, made only when the page has any.
async function getMoviesPage(
  path: string,
  params: Record<string, string>,
  signal?: AbortSignal,
): Promise<MoviesPage> {
  const page = await request(path, moviesPageSchema, params, signal)

  if (getLanguage() === 'en' || !page.results.some(movie => movie.isUntranslated)) {
    return page
  }

  try {
    const english = await request(
      path,
      moviesPageSchema,
      { ...params, language: 'en-US' },
      signal,
    )
    const titles = new Map(english.results.map(movie => [movie.id, movie.title]))

    return {
      ...page,
      results: page.results.map(movie =>
        movie.isUntranslated
          ? { ...movie, title: titles.get(movie.id) ?? movie.title }
          : movie,
      ),
    }
  } catch {
    // Original titles are better than no films.
    return page
  }
}

// Trailers in the site's language, with English ones as well: few films have
// a Ukrainian trailer.
function getVideoLanguages() {
  return [...new Set([getLanguage(), 'en'])].join()
}

function toServiceParams({ ids, region }: Services) {
  return {
    watch_region: region,
    with_watch_providers: ids.join('|'),
    with_watch_monetization_types: 'flatrate|free|ads',
  }
}

export function discoverMovies(
  { genre, year, sort, services }: DiscoverFilters,
  page: number,
  signal?: AbortSignal,
) {
  const params: Record<string, string> = {
    page: String(page),
    include_adult: 'false',
    sort_by: 'popularity.desc',
  }

  if (sort === 'top_rated') {
    params.sort_by = 'vote_average.desc'
    // Without a vote threshold the top is full of films with a single 10/10.
    params['vote_count.gte'] = '500'
  }

  if (sort === 'newest') {
    params.sort_by = 'primary_release_date.desc'
    params['primary_release_date.lte'] = new Date().toISOString().slice(0, 10)
    params['vote_count.gte'] = '20'
  }

  if (genre) {
    params.with_genres = genre
  }

  if (services) {
    Object.assign(params, toServiceParams(services))
  }

  if (year) {
    params.primary_release_year = year
  }

  return getMoviesPage('/discover/movie', params, signal)
}

// The best known films that fit the criteria and are old enough to be watched
// at home. TMDB's length filter is loose: check each film's runtime.
export async function getSuggestions(
  criteria: SuggestionCriteria,
  signal?: AbortSignal,
): Promise<Suggestion[]> {
  const { genres, matchAll, without, keywords, length, minRating, votes, released } = criteria
  const newest = new Date(Date.now() - HOME_RELEASE_DAYS * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10)
  const params: Record<string, string> = {
    include_adult: 'false',
    sort_by: 'vote_count.desc',
    // In TMDB's lists "|" means "or", a comma "and".
    with_genres: genres.join(matchAll ? ',' : '|'),
    without_genres: without.join(),
    'vote_average.gte': String(minRating),
    'vote_count.gte': String(votes.min),
    'with_runtime.gte': String(length.min),
    'with_runtime.lte': String(length.max),
    'primary_release_date.lte': released?.to ? `${released.to}-12-31` : newest,
  }

  if (keywords) {
    params.with_keywords = keywords.join('|')
  }

  if (votes.max) {
    params['vote_count.lte'] = String(votes.max)
  }

  if (released?.from) {
    params['primary_release_date.gte'] = `${released.from}-01-01`
  }

  if (criteria.services) {
    Object.assign(params, toServiceParams(criteria.services))
  }

  if (criteria.forChildren) {
    // American ratings: the only ones TMDB has for nearly every film.
    params.certification_country = 'US'
    params['certification.lte'] = 'PG'
  }

  const getPage = (page: number) =>
    request('/discover/movie', moviesPageSchema, { ...params, page: String(page) }, signal)

  const first = await getPage(1)
  const rest = await Promise.all(
    Array.from(
      { length: Math.max(0, Math.min(first.totalPages, SUGGESTION_PAGES) - 1) },
      (_, index) => getPage(index + 2),
    ),
  )
  const films = [first, ...rest].flatMap(page => page.results)

  return [...new Map(films.map(({ id, genreIds }) => [id, { id, genreIds }])).values()]
}

export function searchMovies(
  query: string,
  year: string,
  page: number,
  signal?: AbortSignal,
) {
  const params: Record<string, string> = {
    query,
    page: String(page),
    include_adult: 'false',
  }

  if (year) {
    params.primary_release_year = year
  }

  return getMoviesPage('/search/movie', params, signal)
}

export function getMovie(id: string, signal?: AbortSignal) {
  return request(
    `/movie/${encodeURIComponent(id)}`,
    movieDetailsSchema,
    {
      append_to_response:
        getLanguage() === 'en' ? 'credits,videos' : 'credits,videos,translations',
      include_video_language: getVideoLanguages(),
    },
    signal,
  )
}

export function getMovieVideos(id: number, signal?: AbortSignal) {
  return request(
    `/movie/${id}/videos`,
    videosSchema,
    { include_video_language: getVideoLanguages() },
    signal,
  )
}

export function getWatchOptions(id: number, signal?: AbortSignal) {
  return request(`/movie/${id}/watch/providers`, watchOptionsSchema, {}, signal)
}

export function getPremieres(id: number, signal?: AbortSignal) {
  return request(`/movie/${id}/release_dates`, premieresSchema, {}, signal)
}

export function getWatchRegions(signal?: AbortSignal) {
  return request('/watch/providers/regions', watchRegionsSchema, {}, signal)
}

export function getWatchServices(region: string, signal?: AbortSignal) {
  return request('/watch/providers/movie', watchServicesSchema, { watch_region: region }, signal)
}

export function getGenres(signal?: AbortSignal) {
  return request('/genre/movie/list', genresSchema, {}, signal)
}
