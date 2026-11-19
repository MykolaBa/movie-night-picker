import type { Movie } from './api'

// Just the fields a card needs; both list items and full details fit.
export type MovieSummary = Omit<Movie, 'genre_ids'>
