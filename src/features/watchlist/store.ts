import { useSyncExternalStore } from 'react'
import type { Movie } from '@/entities/movie/api'

// Just the fields a card needs; both list items and full details fit.
export type MovieSummary = Omit<Movie, 'genre_ids'>

const STORAGE_KEY = 'movie-night-picker:favorites'
const listeners = new Set<() => void>()

function read(): MovieSummary[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')

    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

let favorites = read()

function notify() {
  listeners.forEach(listener => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

// Keep several open tabs in sync.
window.addEventListener('storage', event => {
  if (event.key === STORAGE_KEY) {
    favorites = read()
    notify()
  }
})

export function toggleFavorite(movie: MovieSummary) {
  const exists = favorites.some(item => item.id === movie.id)

  favorites = exists
    ? favorites.filter(item => item.id !== movie.id)
    : [
        ...favorites,
        // Copy field by field so a full API response is not stored.
        {
          id: movie.id,
          title: movie.title,
          overview: movie.overview,
          poster_path: movie.poster_path,
          backdrop_path: movie.backdrop_path,
          release_date: movie.release_date,
          vote_average: movie.vote_average,
        },
      ]

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites))
  } catch {
    // Storage may be full or blocked; favorites still work until reload.
  }

  notify()
}

export function useFavorites() {
  return useSyncExternalStore(subscribe, () => favorites)
}

export function useIsFavorite(id: number) {
  return useFavorites().some(movie => movie.id === id)
}
