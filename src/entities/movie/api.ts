import { request } from '@/shared/api/tmdb'
import type {
  DiscoverFilters,
  Genre,
  MovieDetails,
  MoviesPage,
  Video,
} from './model'

// TMDB never serves pages beyond 500, whatever total_pages says.
const MAX_PAGE = 500

export function getNextPage(lastPage: MoviesPage) {
  const lastAvailable = Math.min(lastPage.total_pages, MAX_PAGE)

  return lastPage.page < lastAvailable ? lastPage.page + 1 : undefined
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

  return request<MoviesPage>('/discover/movie', params, signal)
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

  return request<MoviesPage>('/search/movie', params, signal)
}

export function getMovie(id: string, signal?: AbortSignal) {
  return request<MovieDetails>(
    `/movie/${encodeURIComponent(id)}`,
    { append_to_response: 'credits,videos' },
    signal,
  )
}

export async function getMovieVideos(id: number, signal?: AbortSignal) {
  const data = await request<{ results: Video[] }>(
    `/movie/${id}/videos`,
    {},
    signal,
  )

  return data.results
}

export async function getGenres(signal?: AbortSignal) {
  const data = await request<{ genres: Genre[] }>('/genre/movie/list', {}, signal)

  return data.genres
}
