import { useSyncExternalStore } from 'react'
import type { Movie } from '../api/tmdb'

const STORAGE_KEY = 'movie-night-picker:favorites'
const listeners = new Set<() => void>()

function read(): Movie[] {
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

export function toggleFavorite(movie: Movie) {
  const exists = favorites.some(item => item.id === movie.id)

  favorites = exists
    ? favorites.filter(item => item.id !== movie.id)
    : [
        ...favorites,
        // Store only what a card needs, not the whole API response.
        {
          id: movie.id,
          title: movie.title,
          overview: movie.overview,
          poster_path: movie.poster_path,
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
