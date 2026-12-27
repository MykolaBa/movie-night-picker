import { describe, expect, it } from 'vitest'
import { getSearches } from './criteria'
import { ROLES } from './roles'
import { COMPANIES, DEFAULT_SCENARIO, ENDINGS, getLength, RISKS } from './scenario'

const ALL = [30, 60, 90, 180].flatMap(time =>
  COMPANIES.flatMap(who =>
    ENDINGS.flatMap(after =>
      RISKS.map(risk => ({ ...DEFAULT_SCENARIO, who, after, risk, time })),
    ),
  ),
)
const FAMILY = 10751

describe('getSearches', () => {
  it('never asks for a genre it also leaves out', () => {
    ALL.forEach(scenario =>
      ROLES.flatMap(role => getSearches(role, scenario, 2026)).forEach(({ genres, without }) =>
        expect(genres.filter(genre => without.includes(genre))).toEqual([]),
      ),
    )
  })

  it('never asks for more time than there is', () => {
    ALL.forEach(scenario =>
      ROLES.flatMap(role => getSearches(role, scenario, 2026)).forEach(({ length }) => {
        expect(length.max).toBeLessThanOrEqual(scenario.time)
        expect(length.min).toBeLessThan(length.max)
      }),
    )
  })

  it('shows children family films only, the gamble included', () => {
    ALL.filter(({ who }) => who === 'kids').forEach(scenario =>
      ROLES.flatMap(role => getSearches(role, scenario, 2026)).forEach(({ genres }) =>
        expect(genres).toContain(FAMILY),
      ),
    )
  })

  it('leaves the classic out for those who want something newer', () => {
    expect(getSearches('classic', { ...DEFAULT_SCENARIO, risk: 'fresh' }, 2026)).toEqual([])
    expect(getSearches('classic', DEFAULT_SCENARIO, 2026)[0]?.released).toEqual({ to: 1996 })
  })
})

describe('getSearches with services', () => {
  const services = { ids: [8, 337], region: 'UA' }

  it('looks on the services first, then everywhere', () => {
    ALL.forEach(scenario =>
      ROLES.forEach(role => {
        const everywhere = getSearches(role, scenario, 2026)

        expect(getSearches(role, scenario, 2026, services)).toEqual([
          ...everywhere.map(criteria => ({ ...criteria, services })),
          ...everywhere,
        ])
      }),
    )
  })
})

describe('getLength', () => {
  it('offers short films only when there is no time for more', () => {
    expect(getLength(30)).toEqual({ min: 8, max: 30 })
    expect(getLength(120)).toEqual({ min: 60, max: 120 })
  })
})
