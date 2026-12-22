import { describe, expect, it } from 'vitest'
import { getReleaseState } from './release'

const TODAY = '2026-12-23'

describe('getReleaseState', () => {
  it('sees a film that opened a month ago in cinemas', () => {
    expect(getReleaseState({ cinema: '2026-11-19' }, '2026-11-18', TODAY)).toEqual({
      isNew: true,
      cinema: { date: '2026-11-19', isUpcoming: false },
      home: undefined,
    })
  })

  it('tells an opening today from one ahead', () => {
    expect(getReleaseState({ cinema: TODAY }, '', TODAY).cinema?.isUpcoming).toBe(false)
    expect(getReleaseState({ cinema: '2026-12-24' }, '', TODAY).cinema?.isUpcoming).toBe(true)
  })

  it('names a home release only while it is ahead', () => {
    expect(getReleaseState({ cinema: '2026-11-20', home: '2026-12-29' }, '', TODAY).home).toBe('2026-12-29')
    expect(getReleaseState({ cinema: '2026-11-20', home: '2026-12-01' }, '', TODAY).home).toBeUndefined()
  })

  it('does not call an old film new', () => {
    expect(getReleaseState({ cinema: '1999-03-31' }, '1999-03-31', TODAY)).toEqual({
      isNew: false,
      home: undefined,
    })
    expect(getReleaseState(undefined, '1999-03-31', TODAY).isNew).toBe(false)
    expect(getReleaseState(undefined, '', TODAY).isNew).toBe(false)
  })

  it('goes by the first release anywhere where the country has no dates', () => {
    expect(getReleaseState(undefined, '2026-12-15', TODAY)).toEqual({ isNew: true, home: undefined })
  })
})
