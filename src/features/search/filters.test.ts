import { describe, expect, it } from 'vitest'
import { movie } from '@/test/fixtures'
import { readFilters, refineSearchResults, withParams } from './filters'

describe('readFilters', () => {
  it('reads valid values from the address', () => {
    const params = new URLSearchParams('genre=35&year=1999&sort=top_rated')

    expect(readFilters(params)).toEqual({ genre: '35', year: '1999', sort: 'top_rated' })
  })

  it('falls back to defaults for anything the API would not accept', () => {
    const params = new URLSearchParams('genre=comedy&year=99&sort=random')

    expect(readFilters(params)).toEqual({ genre: '', year: '', sort: 'popular' })
  })
})

describe('withParams', () => {
  it('sets new values and drops empty and default ones', () => {
    const params = new URLSearchParams('search=open&genre=35&sort=newest')
    const next = withParams(params, { genre: '', sort: 'popular', q: 'matrix' })

    expect(next.toString()).toBe('search=open&q=matrix')
  })

  it('does not change the original', () => {
    const params = new URLSearchParams('genre=35')

    withParams(params, { genre: '' })

    expect(params.get('genre')).toBe('35')
  })
})

describe('refineSearchResults', () => {
  const old = movie({ release_date: '1990-01-01', vote_average: 9, genre_ids: [35] })
  const fresh = movie({ release_date: '2020-01-01', vote_average: 6, genre_ids: [18] })

  it('keeps relevance order for "popular"', () => {
    expect(refineSearchResults([fresh, old], { genre: '', year: '', sort: 'popular' })).toEqual([fresh, old])
  })

  it('filters by genre', () => {
    expect(refineSearchResults([fresh, old], { genre: '35', year: '', sort: 'popular' })).toEqual([old])
  })

  it('sorts by rating or date', () => {
    expect(refineSearchResults([fresh, old], { genre: '', year: '', sort: 'top_rated' })).toEqual([old, fresh])
    expect(refineSearchResults([old, fresh], { genre: '', year: '', sort: 'newest' })).toEqual([fresh, old])
  })
})
