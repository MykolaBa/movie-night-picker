import { describe, expect, it } from 'vitest'
import { getPremiere } from './premiere'

const TODAY = '2026-12-23'

describe('getPremiere', () => {
  it('gives a recent premiere', () => {
    expect(getPremiere('2026-11-19', TODAY)).toEqual({ date: '2026-11-19', isUpcoming: false })
  })

  it('tells a premiere today from one ahead', () => {
    expect(getPremiere(TODAY, TODAY)?.isUpcoming).toBe(false)
    expect(getPremiere('2026-12-24', TODAY)?.isUpcoming).toBe(true)
  })

  it('leaves out an old premiere and an unknown one', () => {
    expect(getPremiere('1999-03-31', TODAY)).toBeNull()
    expect(getPremiere(undefined, TODAY)).toBeNull()
  })
})
