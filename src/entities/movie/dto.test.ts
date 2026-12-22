import * as v from 'valibot'
import { describe, expect, it } from 'vitest'
import { movieDetailsSchema, moviesPageSchema, watchOptionsSchema } from './dto'

describe('moviesPageSchema', () => {
  it('turns a TMDB page into the app model', () => {
    const page = v.parse(moviesPageSchema, {
      page: 1,
      total_pages: 3,
      total_results: 60,
      results: [
        {
          id: 603,
          title: 'The Matrix',
          overview: 'A hacker…',
          poster_path: '/p.jpg',
          backdrop_path: '/b.jpg',
          release_date: '1999-03-30',
          vote_average: 8.2,
          genre_ids: [28, 878],
          popularity: 99,
        },
      ],
    })

    expect(page).toEqual({
      page: 1,
      totalPages: 3,
      results: [
        {
          id: 603,
          title: 'The Matrix',
          overview: 'A hacker…',
          posterPath: '/p.jpg',
          backdropPath: '/b.jpg',
          releaseDate: '1999-03-30',
          rating: 8.2,
          genreIds: [28, 878],
          isUntranslated: false,
        },
      ],
    })
  })

  it('fills in fields TMDB leaves out or sends as null', () => {
    const page = v.parse(moviesPageSchema, {
      page: 1,
      total_pages: 1,
      results: [{ id: 1, title: 'Untitled', overview: null, poster_path: null }],
    })

    expect(page.results[0]).toEqual({
      id: 1,
      title: 'Untitled',
      overview: '',
      posterPath: null,
      backdropPath: null,
      releaseDate: '',
      rating: 0,
      genreIds: [],
      isUntranslated: false,
    })
  })

  it('rejects a response without the required fields', () => {
    expect(v.safeParse(moviesPageSchema, { results: [] }).success).toBe(false)
    expect(
      v.safeParse(moviesPageSchema, { page: 1, total_pages: 1, results: [{ title: 'No id' }] })
        .success,
    ).toBe(false)
  })
})

describe('movieDetailsSchema', () => {
  it('flattens credits and videos', () => {
    const movie = v.parse(movieDetailsSchema, {
      id: 603,
      title: 'The Matrix',
      runtime: 136,
      genres: [{ id: 28, name: 'Action' }],
      credits: {
        cast: [{ id: 6384, name: 'Keanu Reeves', character: 'Neo', profile_path: '/k.jpg' }],
        crew: [{ id: 9339, name: 'Lana Wachowski', job: 'Director' }],
      },
      videos: {
        results: [{ key: 'abc', name: 'Trailer', site: 'YouTube', type: 'Trailer', official: true }],
      },
    })

    expect(movie.cast).toEqual([
      { id: 6384, name: 'Keanu Reeves', character: 'Neo', profilePath: '/k.jpg' },
    ])
    expect(movie.crew[0]?.job).toBe('Director')
    expect(movie.videos[0]?.key).toBe('abc')
    expect(movie.tagline).toBe('')
  })

  it('copes with details that have no credits or videos', () => {
    const movie = v.parse(movieDetailsSchema, { id: 1, title: 'Short' })

    expect(movie).toMatchObject({ cast: [], crew: [], videos: [], genres: [], runtime: null })
  })
})

describe('films without a translation', () => {
  it('marks a title left in the original language, but not an English one', () => {
    const page = v.parse(moviesPageSchema, {
      page: 1,
      total_pages: 1,
      results: [
        { id: 1, title: '功夫', original_title: '功夫', original_language: 'zh' },
        { id: 2, title: 'Матриця', original_title: 'The Matrix', original_language: 'en' },
        { id: 3, title: 'Heat', original_title: 'Heat', original_language: 'en' },
      ],
    })

    expect(page.results.map(movie => movie.isUntranslated)).toEqual([true, false, false])
  })

  it('fills the gaps of a film page from English', () => {
    const movie = v.parse(movieDetailsSchema, {
      id: 1,
      title: '功夫',
      original_title: '功夫',
      original_language: 'zh',
      overview: '',
      translations: {
        translations: [
          { iso_639_1: 'en', data: { title: 'Kung Fu Hustle', overview: 'A gang…', tagline: '' } },
        ],
      },
    })

    expect(movie).toMatchObject({ title: 'Kung Fu Hustle', overview: 'A gang…', tagline: '' })
  })
})

describe('watchOptionsSchema', () => {
  it('groups services by how they are paid for, each named once', () => {
    const apple = { provider_id: 2, provider_name: 'Apple TV Store', logo_path: '/a.png' }
    const plex = { provider_id: 538, provider_name: 'Plex' }
    const options = v.parse(watchOptionsSchema, {
      results: { UA: { link: 'https://tmdb/603', rent: [apple], buy: [apple], ads: [plex], free: [plex] } },
    })

    expect(options.UA).toEqual({
      url: 'https://tmdb/603',
      subscription: [],
      free: [{ id: 538, name: 'Plex', logoPath: null }],
      rentOrBuy: [{ id: 2, name: 'Apple TV Store', logoPath: '/a.png' }],
    })
  })
})
