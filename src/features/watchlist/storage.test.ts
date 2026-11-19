import { describe, expect, it } from 'vitest'
import { parseFavorites } from './storage'

const saved = {
  id: 1,
  title: 'Heat',
  overview: '',
  posterPath: '/p.jpg',
  backdropPath: null,
  releaseDate: '1995-12-15',
  rating: 7.9,
}

describe('parseFavorites', () => {
  it('reads the current format', () => {
    expect(parseFavorites(JSON.stringify([saved]))).toEqual([saved])
  })

  it('migrates lists saved with TMDB field names', () => {
    const legacy = {
      id: 1,
      title: 'Heat',
      overview: '',
      poster_path: '/p.jpg',
      backdrop_path: null,
      release_date: '1995-12-15',
      vote_average: 7.9,
    }

    expect(parseFavorites(JSON.stringify([legacy]))).toEqual([saved])
  })

  it('drops broken entries and keeps the rest', () => {
    const json = JSON.stringify([saved, { id: 'x' }, null, { ...saved, id: 2 }])

    expect(parseFavorites(json).map(movie => movie.id)).toEqual([1, 2])
  })

  it('returns an empty list for missing or invalid storage', () => {
    expect(parseFavorites(null)).toEqual([])
    expect(parseFavorites('not json')).toEqual([])
    expect(parseFavorites('{"id":1}')).toEqual([])
  })
})
