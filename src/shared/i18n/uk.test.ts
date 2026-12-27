import { describe, expect, it } from 'vitest'
import { uk } from './uk'

describe('Ukrainian plurals', () => {
  it('agree with the number', () => {
    const { films } = uk.watchlist

    expect([1, 3, 5, 11, 12, 21, 24, 100].map(films)).toEqual([
      'фільм',
      'фільми',
      'фільмів',
      'фільмів',
      'фільмів',
      'фільм',
      'фільми',
      'фільмів',
    ])
    expect([1, 3, 5, 21].map(uk.watchlist.choosingFrom)).toEqual([
      'Вибираємо з 1 фільму',
      'Вибираємо з 3 фільмів',
      'Вибираємо з 5 фільмів',
      'Вибираємо з 21 фільму',
    ])
    expect(uk.nav.saved(2)).toBe('2 збережені фільми')
  })
})
