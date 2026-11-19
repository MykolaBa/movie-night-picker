import { IMAGE_URL } from '@/shared/api/tmdb'
import type { ImageSize } from '@/shared/api/tmdb'

// Shapes of the TMDB responses used by the app.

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

// Just the fields a card needs; both list items and full details fit.
export type MovieSummary = Omit<Movie, 'genre_ids'>

export interface MoviesPage {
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

export interface CrewMember {
  id: number
  name: string
  job: string
}

export interface Video {
  id: string
  key: string
  name: string
  site: string
  type: string
  official: boolean
}

export interface MovieDetails extends MovieSummary {
  tagline: string
  runtime: number | null
  genres: Genre[]
  credits: { cast: CastMember[]; crew: CrewMember[] }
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

export const DEFAULT_FILTERS: DiscoverFilters = {
  genre: '',
  year: '',
  sort: 'popular',
}

// The film's landscape still in the given size, or its poster when it has
// none.
export function getMovieImage(movie: MovieSummary, size: ImageSize = 'card') {
  if (movie.backdrop_path) {
    return IMAGE_URL[size] + movie.backdrop_path
  }

  return movie.poster_path ? IMAGE_URL.poster + movie.poster_path : null
}
