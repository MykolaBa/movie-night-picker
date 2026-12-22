import { QueryClient } from '@tanstack/react-query'
import { beforeEach, describe, expect, it } from 'vitest'
import { movieQueries } from '@/entities/movie/queries'
import { getCriteria } from './moods'
import { pickFilm } from './pickFilm'

// The cache is filled beforehand, so nothing is requested.
function createClient(runtimes: Record<number, number>) {
  const client = new QueryClient()

  client.setQueryData(
    movieQueries.suggestions(getCriteria('laugh', '90')).queryKey,
    Object.keys(runtimes).map(Number),
  )
  Object.entries(runtimes).forEach(([id, runtime]) => {
    client.setQueryData<unknown>(movieQueries.detail(id).queryKey, { id: Number(id), runtime })
  })

  return client
}

describe('pickFilm', () => {
  let client: QueryClient

  beforeEach(() => {
    client = createClient({ 1: 85, 2: 238, 3: 90 })
  })

  it('passes over films that are too long', async () => {
    expect(await pickFilm(client, 'laugh', '90', ['1'])).toBe('3')
  })

  it('returns to seen films when nothing else is left', async () => {
    expect(['1', '3']).toContain(await pickFilm(client, 'laugh', '90', ['1', '3']))
  })

  it('finds nothing when every film is too long', async () => {
    expect(await pickFilm(createClient({ 2: 238 }), 'laugh', '90', [])).toBeNull()
  })
})
