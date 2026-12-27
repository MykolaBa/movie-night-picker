import { IMAGE_URL } from '@/shared/api/tmdb'
import type { ImageSize } from '@/shared/api/tmdb'

// The app's own film model. TMDB's field names stop at dto.ts; everything
// else works with these.

export interface Movie {
  id: number
  title: string
  overview: string
  // Image paths on TMDB's CDN; the size is chosen where they are shown.
  posterPath: string | null
  backdropPath: string | null
  // "YYYY-MM-DD", or "" when TMDB has no date.
  releaseDate: string
  // 0–10; 0 means "not rated yet".
  rating: number
  genreIds: number[]
}

// Just the fields a card needs; both list items and full details fit.
export type MovieSummary = Omit<Movie, 'genreIds'>

export interface MoviesPage {
  page: number
  totalPages: number
  results: Movie[]
}

export interface Genre {
  id: number
  name: string
}

export interface CastMember {
  id: number
  name: string
  character: string
  profilePath: string | null
}

export interface CrewMember {
  id: number
  name: string
  job: string
}

export interface Video {
  // Two-letter code of the language it is in, such as "uk".
  language: string
  key: string
  name: string
  site: string
  type: string
  official: boolean
}

export interface WatchProvider {
  id: number
  name: string
  logoPath: string | null
}

// Where a film can be watched in one country.
export interface WatchOptions {
  // TMDB's page with a direct link to the film in each service.
  url: string
  subscription: WatchProvider[]
  // Free, with or without ads.
  free: WatchProvider[]
  rentOrBuy: WatchProvider[]
}

export interface MovieDetails extends MovieSummary {
  tagline: string
  // How many people the rating comes from.
  votes: number
  runtime: number | null
  genres: Genre[]
  cast: CastMember[]
  crew: CrewMember[]
  videos: Video[]
}

// Their names are in the dictionaries (search.sort).
export const SORT_KEYS = ['popular', 'top_rated', 'newest'] as const

export type SortKey = (typeof SORT_KEYS)[number]

// Only films on any of these services (TMDB's numbers), not for extra money.
export interface Services {
  ids: number[]
  region: string
}

export interface DiscoverFilters {
  genre: string
  year: string
  sort: SortKey
  services?: Services
}

export const DEFAULT_FILTERS: DiscoverFilters = {
  genre: '',
  year: '',
  sort: 'popular',
}

// What a suggested film should be like. Genres and keywords are TMDB's numbers.
export interface SuggestionCriteria {
  services?: Services
  // Any one of these, or every one with matchAll. Empty means any genre.
  genres: number[]
  matchAll?: boolean
  // None of these.
  without: number[]
  // At least one of these, when given.
  keywords?: number[]
  // In minutes.
  length: { min: number; max: number }
  minRating: number
  // How many people have rated it.
  votes: { min: number; max?: number }
  // Years, both included.
  released?: { from?: number; to?: number }
  // Only films rated for children, where TMDB knows the rating.
  forChildren?: boolean
}

export interface Suggestion {
  id: number
  genreIds: number[]
}

// Only the summary fields, so a full details object is never stored or
// passed on by accident.
export function toSummary(movie: MovieSummary): MovieSummary {
  const { id, title, overview, posterPath, backdropPath, releaseDate, rating } = movie

  return { id, title, overview, posterPath, backdropPath, releaseDate, rating }
}

// The film's landscape still in the given size, or its poster when it has
// none.
export function getMovieImage(movie: MovieSummary, size: ImageSize = 'card') {
  if (movie.backdropPath) {
    return IMAGE_URL[size] + movie.backdropPath
  }

  return movie.posterPath ? IMAGE_URL.poster + movie.posterPath : null
}
