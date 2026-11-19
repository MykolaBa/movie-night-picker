import { describe, expect, it } from 'vitest'
import { movie } from '@/test/fixtures'
import { sortWatchlist } from './sortWatchlist'

describe('sortWatchlist', () => {
  const short = movie({ rating: 6, releaseDate: '2001-01-01' })
  const long = movie({ rating: 9, releaseDate: '2021-01-01' })
  const unknown = movie({ rating: 7, releaseDate: '1991-01-01' })
  const list = [unknown, long, short]
  const runtimes = new Map([[short.id, 90], [long.id, 180]])
  const runtimeOf = (id: number) => runtimes.get(id)

  it('keeps the order added and does not change the original', () => {
    const sorted = sortWatchlist(list, 'added', runtimeOf)

    expect(sorted).toEqual(list)
    expect(sorted).not.toBe(list)
  })

  it('sorts by rating and by date', () => {
    expect(sortWatchlist(list, 'rating', runtimeOf)).toEqual([long, unknown, short])
    expect(sortWatchlist(list, 'newest', runtimeOf)).toEqual([long, short, unknown])
  })

  it('puts films of unknown length last', () => {
    expect(sortWatchlist(list, 'runtime', runtimeOf)).toEqual([short, long, unknown])
  })
})
