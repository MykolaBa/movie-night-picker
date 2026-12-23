import { describe, expect, it } from 'vitest'
import { playDuel, readMoves } from './duel'

const BILL = ['lead', 'dark', 'classic', 'wild']

describe('playDuel', () => {
  it('starts from the end of the bill and keeps the main role for the final', () => {
    expect(playDuel(BILL, '')).toEqual({ round: 1, rounds: 3, pair: ['wild', 'classic'] })
    expect(playDuel(BILL, '10')).toEqual({ round: 3, rounds: 3, pair: ['classic', 'lead'] })
  })

  it('counts the duels the winner won', () => {
    expect(playDuel(BILL, '000')).toEqual({ winner: 'wild', wins: 3 })
    expect(playDuel(BILL, '010')).toEqual({ winner: 'dark', wins: 2 })
    expect(playDuel(BILL, '001')).toEqual({ winner: 'lead', wins: 1 })
  })

  it('needs two films', () => {
    expect(playDuel(['lead'], '')).toBeNull()
    expect(playDuel([], '')).toBeNull()
  })
})

describe('readMoves', () => {
  it('takes only choices between two', () => {
    expect(readMoves('')).toBe('')
    expect(readMoves('0110')).toBe('0110')
    expect(readMoves('012')).toBeNull()
    expect(readMoves(null)).toBeNull()
  })
})
