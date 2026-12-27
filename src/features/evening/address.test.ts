import { describe, expect, it } from 'vitest'
import { getStep, readEvening, toParams } from './address'
import type { Evening } from './address'
import { DEFAULT_SCENARIO } from './scenario'

const read = (query: string) => readEvening(new URLSearchParams(query))

const EVENING: Evening = {
  scenario: { who: 'kids', after: 'scare', risk: 'odd', time: 45, where: 'mine' },
  members: [
    { role: 'lead', id: 10681 },
    { role: 'classic', id: 2493 },
    { role: 'wild', id: 389 },
  ],
  isCasting: false,
  moves: '1',
}

describe('the evening in the address', () => {
  it('reads back what it writes', () => {
    expect(readEvening(new URLSearchParams(toParams(EVENING)))).toEqual(EVENING)
  })

  it('mentions services only when the films are to be on them', () => {
    const anywhere = { ...EVENING, scenario: DEFAULT_SCENARIO }

    expect(toParams(EVENING)).toHaveProperty('where', 'mine')
    expect(toParams(anywhere)).not.toHaveProperty('where')
    expect(read('who=two').scenario.where).toBe('any')
  })

  it('drops values that do not exist', () => {
    expect(read('who=cat&where=moon&after=angry&risk=5&time=9000&films=boss-1_lead-x&duel=7')).toEqual({
      scenario: DEFAULT_SCENARIO,
      members: [],
      isCasting: false,
      moves: null,
    })
  })

  it('starts a script from one answer', () => {
    expect(read('after=cry').scenario).toEqual({ ...DEFAULT_SCENARIO, after: 'cry' })
  })

  it('knows which screen it stands for', () => {
    expect(getStep({ ...EVENING, members: [], moves: null })).toBe('scenario')
    expect(getStep(read('after=cry&films='))).toBe('casting')
    expect(getStep({ ...EVENING, moves: null })).toBe('bill')
    expect(getStep({ ...EVENING, moves: '' })).toBe('duel')
    expect(getStep({ ...EVENING, moves: '1' })).toBe('duel')
    expect(getStep({ ...EVENING, moves: '10' })).toBe('winner')
  })
})
