// The TMDB HTTP client: one request() for every endpoint, the errors it can
// raise, and the image CDN. Knows nothing about what the endpoints return.

const API_URL = 'https://api.themoviedb.org/3'
const API_KEY: string | undefined = import.meta.env.VITE_TMDB_API_KEY
const LANGUAGE = 'en-US'

// Image sizes served by TMDB's CDN, by where they are shown.
export const IMAGE_URL = {
  thumb: 'https://image.tmdb.org/t/p/w92',
  profile: 'https://image.tmdb.org/t/p/w185',
  poster: 'https://image.tmdb.org/t/p/w342',
  card: 'https://image.tmdb.org/t/p/w780',
  backdrop: 'https://image.tmdb.org/t/p/w1280',
} as const

export type ImageSize = keyof typeof IMAGE_URL

export class NotFoundError extends Error {
  constructor() {
    super('Not found')
    this.name = 'NotFoundError'
  }
}

export class MissingApiKeyError extends Error {
  constructor() {
    super('TMDB API key is missing')
    this.name = 'MissingApiKeyError'
  }
}

// Errors that will not go away on a second attempt. Used as the default
// retry policy of every query.
export function shouldRetry(failureCount: number, error: Error) {
  return (
    !(error instanceof MissingApiKeyError) &&
    !(error instanceof NotFoundError) &&
    failureCount < 2
  )
}

export async function request<T>(
  path: string,
  params: Record<string, string> = {},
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
