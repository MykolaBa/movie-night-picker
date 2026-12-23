import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'
import { movieQueries } from '@/entities/movie/queries'
import { castBill, castRole } from './castBill'
import { getSearches } from './criteria'
import { ROLES } from './roles'
import { DEFAULT_SCENARIO, TIME } from './scenario'
import type { Scenario } from './scenario'

const YEAR = new Date().getFullYear()

// The cache is filled beforehand, so nothing is requested: every search of
// these scenarios finds the same films.
function createClient(runtimes: Record<number, number>, scenarios: Scenario[]) {
  const client = new QueryClient()
  const found = Object.keys(runtimes).map(id => ({ id: Number(id), genreIds: [] }))

  scenarios.forEach(scenario =>
    ROLES.flatMap(role => getSearches(role, scenario, YEAR)).forEach(criteria =>
      client.setQueryData(movieQueries.suggestions(criteria).queryKey, found),
    ),
  )
  Object.entries(runtimes).forEach(([id, runtime]) =>
    client.setQueryData<unknown>(movieQueries.detail(id).queryKey, {
      id: Number(id),
      runtime,
      backdropPath: '/still.jpg',
    }),
  )

  return client
}

describe('castBill', () => {
  it('gives every role its own film', async () => {
    const client = createClient({ 1: 90, 2: 91, 3: 92, 4: 93, 5: 94 }, [DEFAULT_SCENARIO])
    const { members } = await castBill(client, DEFAULT_SCENARIO)

    expect(members.map(({ role }) => role)).toEqual([...ROLES])
    expect(new Set(members.map(({ id }) => id)).size).toBe(5)
  })

  it('leaves out roles nobody fits, and films that are too long', async () => {
    const client = createClient({ 1: 90, 2: 238 }, [DEFAULT_SCENARIO])

    expect((await castBill(client, DEFAULT_SCENARIO)).members).toEqual([{ role: 'lead', id: 1 }])
  })

  it('says how much time would be enough', async () => {
    const at = (time: number) => ({ ...DEFAULT_SCENARIO, time })
    const client = createClient({ 1: 110 }, [60, 90, 120].map(at))

    expect(await castBill(client, at(60))).toEqual({ members: [], enoughTime: 120 })
  })

  it('admits it when nothing fits even the longest evening', async () => {
    const longest = { ...DEFAULT_SCENARIO, time: TIME.max }

    expect(await castBill(createClient({ 1: 238 }, [longest]), longest)).toEqual({
      members: [],
      enoughTime: null,
    })
  })
})

describe('castRole', () => {
  it('does not offer again those already turned down', async () => {
    const client = createClient({ 1: 90, 2: 91 }, [DEFAULT_SCENARIO])

    expect(await castRole(client, 'dark', DEFAULT_SCENARIO, new Set([1]))).toEqual({
      role: 'dark',
      id: 2,
    })
    expect(await castRole(client, 'dark', DEFAULT_SCENARIO, new Set([1, 2]))).toBeNull()
  })
})
