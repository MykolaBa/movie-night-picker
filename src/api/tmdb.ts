const API_URL = 'https://api.themoviedb.org/3'
const API_KEY: string | undefined = import.meta.env.VITE_TMDB_API_KEY

export const POSTER_URL = 'https://image.tmdb.org/t/p/w342'
export const BACKDROP_URL = 'https://image.tmdb.org/t/p/w1280'
export const PROFILE_URL = 'https://image.tmdb.org/t/p/w185'

export interface Movie {
  id: number
  title: string
  overview: string
  poster_path: string | null
  release_date: string
  vote_average: number
}

export interface MoviesResponse {
  page: number
  results: Movie[]
  total_pages: number
  total_results: number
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
}

export interface MovieDetails extends Movie {
  tagline: string
  runtime: number | null
  backdrop_path: string | null
  genres: { id: number; name: string }[]
  credits: { cast: CastMember[] }
  videos: { results: Video[] }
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

export function getPopularMovies(signal?: AbortSignal) {
  return request<MoviesResponse>('/movie/popular', { language: 'en-US' }, signal)
}

export function getMovie(id: string, signal?: AbortSignal) {
  return request<MovieDetails>(
    `/movie/${encodeURIComponent(id)}`,
    { language: 'en-US', append_to_response: 'credits,videos' },
    signal,
  )
}

export function searchMovies(query: string, signal?: AbortSignal) {
  return request<MoviesResponse>(
    '/search/movie',
    { query, language: 'en-US', include_adult: 'false' },
    signal,
  )
}
