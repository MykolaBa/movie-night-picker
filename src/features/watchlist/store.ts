import { toSummary } from '@/entities/movie/model'
import type { MovieSummary } from '@/entities/movie/model'
import { createStore, useStore } from '@/shared/lib/createStore'
import { parseFavorites } from './storage'

const STORAGE_KEY = 'movie-night-picker:favorites'

function read() {
  try {
    return parseFavorites(localStorage.getItem(STORAGE_KEY))
  } catch {
    // Storage may be blocked (private mode, site settings).
    return []
  }
}

const favorites = createStore(read())

let isSyncingFromStorage = false

favorites.subscribe(() => {
  if (isSyncingFromStorage) {
    return
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites.get()))
  } catch {
    // Storage may be full or blocked; favorites still work until reload.
  }
})

// Keep several open tabs in sync.
window.addEventListener('storage', event => {
  if (event.key === STORAGE_KEY) {
    isSyncingFromStorage = true
    favorites.set(read())
    isSyncingFromStorage = false
  }
})

export function toggleFavorite(movie: MovieSummary) {
  favorites.set(current =>
    current.some(item => item.id === movie.id)
      ? current.filter(item => item.id !== movie.id)
      : [...current, toSummary(movie)],
  )
}

export function useFavorites() {
  return useStore(favorites)
}

export function useIsFavorite(id: number) {
  return useStore(favorites, list => list.some(movie => movie.id === id))
}
