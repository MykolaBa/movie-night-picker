import { request } from '@/shared/api/tmdb'
import { getLanguage } from '@/shared/i18n'
import {
  genresSchema,
  movieDetailsSchema,
  moviesPageSchema,
  releaseDatesSchema,
  videosSchema,
  watchOptionsSchema,
  watchRegionsSchema,
} from './dto'
import type { DiscoverFilters, MoviesPage } from './model'

// TMDB never serves pages beyond 500, whatever totalPages says.
const MAX_PAGE = 500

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

export function discoverMovies(
  { genre, year, sort }: DiscoverFilters,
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

  if (year) {
    params.primary_release_year = year
  }

  return getMoviesPage('/discover/movie', params, signal)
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

export function getReleaseDates(id: number, signal?: AbortSignal) {
  return request(`/movie/${id}/release_dates`, releaseDatesSchema, {}, signal)
}

export function getWatchRegions(signal?: AbortSignal) {
  return request('/watch/providers/regions', watchRegionsSchema, {}, signal)
}

export function getGenres(signal?: AbortSignal) {
  return request('/genre/movie/list', genresSchema, {}, signal)
}
