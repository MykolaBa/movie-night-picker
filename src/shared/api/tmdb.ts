import * as v from 'valibot'
import { getLanguage } from '@/shared/i18n'

// The TMDB HTTP client: one request() for every endpoint, the errors it can
// raise, and the image CDN. Each caller passes the schema of what it expects
// back, so nothing unchecked leaves this file.

const API_URL = 'https://api.themoviedb.org/3'
const TMDB_LANGUAGES = { en: 'en-US', uk: 'uk-UA' }
const API_KEY: string | undefined = import.meta.env.VITE_TMDB_API_KEY

// Image sizes served by TMDB's CDN, by where they are shown.
export const IMAGE_URL = {
  thumb: 'https://image.tmdb.org/t/p/w92',
  profile: 'https://image.tmdb.org/t/p/w185',
  poster: 'https://image.tmdb.org/t/p/w342',
  card: 'https://image.tmdb.org/t/p/w780',
  // A few kilobytes: stands in, blurred, while the real picture loads.
  preview: 'https://image.tmdb.org/t/p/w300',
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

// TMDB answered, but not in the expected shape (the API changed).
export class InvalidResponseError extends Error {
  constructor(path: string, issues: v.BaseIssue<unknown>[]) {
    super(`Unexpected TMDB response for ${path}: ${v.summarize(issues as [v.BaseIssue<unknown>])}`)
    this.name = 'InvalidResponseError'
  }
}

// Errors that will not go away on a second attempt. Used as the default
// retry policy of every query.
export function shouldRetry(failureCount: number, error: Error) {
  return (
    !(error instanceof MissingApiKeyError) &&
    !(error instanceof NotFoundError) &&
    !(error instanceof InvalidResponseError) &&
    failureCount < 2
  )
}

export async function request<TSchema extends v.GenericSchema>(
  path: string,
  schema: TSchema,
  params: Record<string, string> = {},
  signal?: AbortSignal,
): Promise<v.InferOutput<TSchema>> {
  if (!API_KEY) {
    throw new MissingApiKeyError()
  }

  const url = new URL(API_URL + path)
  const headers: Record<string, string> = { accept: 'application/json' }

  // A `language` among the params wins over the one chosen on the site.
  url.searchParams.set('language', TMDB_LANGUAGES[getLanguage()])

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

  const result = v.safeParse(schema, await response.json())

  if (!result.success) {
    throw new InvalidResponseError(path, result.issues)
  }

  return result.output
}
