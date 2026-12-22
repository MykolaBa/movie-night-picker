import { describe, expect, it } from 'vitest'
import { fitsTime, getCriteria, MOODS, readChoice, toParams } from './moods'

describe('moods', () => {
  it('never asks for a genre it also leaves out', () => {
    MOODS.forEach(mood => {
      const { genres, without } = getCriteria(mood, 'any')

      expect(genres.filter(genre => without.includes(genre))).toEqual([])
    })
  })

  it('checks the real length of a film', () => {
    expect(fitsTime(90, '90')).toBe(true)
    expect(fitsTime(91, '90')).toBe(false)
    expect(fitsTime(238, 'any')).toBe(true)
  })

  it('does not trust a missing length when time is short', () => {
    expect(fitsTime(null, '120')).toBe(false)
    expect(fitsTime(0, '120')).toBe(false)
    expect(fitsTime(null, 'any')).toBe(true)
  })

  it('drops values from the address that do not exist', () => {
    expect(readChoice(new URLSearchParams('mood=angry&time=5&film=x'))).toEqual({
      mood: null,
      time: 'any',
      film: null,
    })
  })

  it('reads back what it writes', () => {
    const choice = { mood: 'cozy', time: '90', film: '603' } as const

    expect(readChoice(new URLSearchParams(toParams(choice)))).toEqual(choice)
  })
})
