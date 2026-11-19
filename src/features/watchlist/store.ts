import type { MovieSummary } from '@/entities/movie/model'
import { createStore, useStore } from '@/shared/lib/createStore'

const STORAGE_KEY = 'movie-night-picker:favorites'

function read(): MovieSummary[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')

    return Array.isArray(parsed) ? parsed : []
  } catch {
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
      : [
          ...current,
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
        ],
  )
}

export function useFavorites() {
  return useStore(favorites)
}

export function useIsFavorite(id: number) {
  return useStore(favorites, list => list.some(movie => movie.id === id))
}
