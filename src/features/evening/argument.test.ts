import { describe, expect, it } from 'vitest'
import type { MovieDetails } from '@/entities/movie/model'
import { setLanguage } from '@/shared/i18n'
import { uk } from '@/shared/i18n/uk'
import { movie } from '@/test/fixtures'
import { getArgument } from './argument'
import type { Role } from './roles'
import { DEFAULT_SCENARIO } from './scenario'

// Numbers and times follow the language of the site.
setLanguage('uk')

const ROMANCE = { id: 10749, name: 'Romance' }

function details(fields: Partial<MovieDetails>): MovieDetails {
  return {
    ...movie({ rating: 8, releaseDate: '1986-05-01' }),
    tagline: '',
    votes: 401,
    runtime: 100,
    genres: [],
    cast: [],
    crew: [],
    videos: [],
    ...fields,
  }
}

const say = (role: Role, film: MovieDetails, bill = [film]) =>
  getArgument(role, film, {
    text: uk,
    scenario: DEFAULT_SCENARIO,
    now: new Date(2026, 11, 23, 20, 40),
    bill,
  })

describe('getArgument', () => {
  it('names the company only when the genre suits it', () => {
    expect(say('lead', details({ genres: [ROMANCE] }))).toContain('на двох, про кохання')
    expect(say('lead', details({}))).not.toContain('на двох')
    expect(say('lead', details({}))).toContain('Титри о 22:20')
  })

  it('counts years with the right ending, and the votes', () => {
    expect(say('classic', details({}))).toContain('Йому 40 років')
    expect(say('dark', details({}))).toContain('голосів на TMDB лише 401')
  })

  it('calls a film the shortest only when it is', () => {
    const short = details({ runtime: 80 })
    const long = details({ runtime: 95 })

    expect(say('short', short, [short, long])).toContain('Найкоротший в афіші: 1 год 20 хв')
    expect(say('short', long, [short, long])).toContain('Лише 1 год 35 хв')
  })
})
