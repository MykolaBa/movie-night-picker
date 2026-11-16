const API_URL = 'https://api.themoviedb.org/3'
const API_KEY: string | undefined = import.meta.env.VITE_TMDB_API_KEY
const LANGUAGE = 'en-US'
// TMDB never serves pages beyond 500, whatever total_pages says.
const MAX_PAGE = 500

export const POSTER_URL = 'https://image.tmdb.org/t/p/w342'
export const BACKDROP_URL = 'https://image.tmdb.org/t/p/w1280'
export const CARD_URL = 'https://image.tmdb.org/t/p/w780'
export const PROFILE_URL = 'https://image.tmdb.org/t/p/w185'
export const THUMB_URL = 'https://image.tmdb.org/t/p/w92'

export interface Movie {
  id: number
  title: string
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  release_date: string
  vote_average: number
  genre_ids: number[]
}

export interface MoviesResponse {
  page: number
  results: Movie[]
  total_pages: number
  total_results: number
}

export interface Genre {
  id: number
  name: string
}

export interface CastMember {
  id: number
  name: string
  character: string
  profile_path: string | null
}

export interface Video {
  id: string
  key: string
  name: string
  site: string
  type: string
  official: boolean
}

export interface MovieDetails extends Omit<Movie, 'genre_ids'> {
  tagline: string
  runtime: number | null
  genres: Genre[]
  credits: { cast: CastMember[] }
  videos: { results: Video[] }
}

export const SORT_OPTIONS = {
  popular: 'Most popular',
  top_rated: 'Top rated',
  newest: 'Newest',
} as const

export type SortKey = keyof typeof SORT_OPTIONS

export interface DiscoverFilters {
  genre: string
  year: string
  sort: SortKey
}

export class NotFoundError extends Error {
  constructor() {
    super('Movie not found')
    this.name = 'NotFoundError'
  }
}

export class MissingApiKeyError extends Error {
  constructor() {
    super('TMDB API key is missing')
    this.name = 'MissingApiKeyError'
  }
}

// Errors that will not go away on a second attempt.
export function shouldRetry(failureCount: number, error: Error) {
  return (
    !(error instanceof MissingApiKeyError) &&
    !(error instanceof NotFoundError) &&
    failureCount < 2
  )
}

export function getNextPage(lastPage: MoviesResponse) {
  const lastAvailable = Math.min(lastPage.total_pages, MAX_PAGE)

  return lastPage.page < lastAvailable ? lastPage.page + 1 : undefined
}

async function request<T>(
  path: string,
  params: Record<string, string>,
  signal?: AbortSignal,
): Promise<T> {
  if (!API_KEY) {
    throw new MissingApiKeyError()
  }

  const url = new URL(API_URL + path)
  const headers: Record<string, string> = { accept: 'application/json' }

  url.searchParams.set('language', LANGUAGE)

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value)
  })

  // TMDB issues two credentials: a short v3 key and a long v4 token (JWT).
  if (API_KEY.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${API_KEY}`
  } else {
    url.searchParams.set('api_key', API_KEY)
  }

  const response = await fetch(url, { headers, signal })

  if (response.status === 404) {
    throw new NotFoundError()
  }

  if (!response.ok) {
    throw new Error(`TMDB request failed with status ${response.status}`)
  }

  return response.json() as Promise<T>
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

  return request<MoviesResponse>('/discover/movie', params, signal)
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

  return request<MoviesResponse>('/search/movie', params, signal)
}

export async function getMovieVideos(id: number, signal?: AbortSignal) {
  const data = await request<{ results: Video[] }>(
    `/movie/${id}/videos`,
    {},
    signal,
  )

  return data.results
}

// Paths of extra stills from a movie. Only images without a language are
// requested: those are clean frames, without the title printed on them.
export async function getMovieStills(id: number, signal?: AbortSignal) {
  const data = await request<{ backdrops: { file_path: string }[] }>(
    `/movie/${id}/images`,
    { include_image_language: 'null' },
    signal,
  )

  return data.backdrops.map(image => image.file_path)
}

const VIDEO_PRIORITY = {
  trailer: ['Trailer', 'Teaser', 'Clip'],
  clip: ['Clip', 'Teaser', 'Trailer'],
}

// YouTube ids of a movie's videos, best candidate first. Several are
// returned because some videos cannot be embedded on other sites.
export function pickVideoKeys(
  videos: Video[],
  prefer: keyof typeof VIDEO_PRIORITY,
) {
  const order = VIDEO_PRIORITY[prefer]

  return videos
    .filter(video => video.site === 'YouTube' && order.includes(video.type))
    .sort(
      (a, b) =>
        order.indexOf(a.type) - order.indexOf(b.type) ||
        Number(b.official) - Number(a.official),
    )
    .map(video => video.key)
}

export async function getGenres(signal?: AbortSignal) {
  const data = await request<{ genres: Genre[] }>('/genre/movie/list', {}, signal)

  return data.genres
}

export function getMovie(id: string, signal?: AbortSignal) {
  return request<MovieDetails>(
    `/movie/${encodeURIComponent(id)}`,
    { append_to_response: 'credits,videos' },
    signal,
  )
}
