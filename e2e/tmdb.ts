import type { Page, Route } from '@playwright/test'

// A small stand-in for TMDB: made-up films, answered in TMDB's own format and
// searched by the same filters. The tests need neither the network nor a key,
// and never depend on what is popular today.

const COMEDY = 35
const DRAMA = 18
const FAMILY = 10751
const ROMANCE = 10749
const SCIENCE_FICTION = 878

const GENRES = [
  { id: COMEDY, name: 'Comedy' },
  { id: DRAMA, name: 'Drama' },
  { id: FAMILY, name: 'Family' },
  { id: ROMANCE, name: 'Romance' },
  { id: SCIENCE_FICTION, name: 'Science Fiction' },
]

interface Film {
  id: number
  title: string
  // The Ukrainian title, when there is a translation.
  uk?: string
  year: number
  runtime: number
  rating: number
  votes: number
  genres: number[]
  tagline?: string
}

// In order of popularity.
export const FILMS: Film[] = [
  { id: 1, title: 'The Last Projectionist', uk: 'Останній кіномеханік', year: 2019, runtime: 110, rating: 7.6, votes: 9000, genres: [DRAMA] },
  { id: 2, title: 'Paris at Half Past Nine', uk: 'Париж о пів на десяту', year: 2014, runtime: 104, rating: 7.4, votes: 8000, genres: [ROMANCE] },
  { id: 3, title: 'Orbit of Glass', uk: 'Скляна орбіта', year: 2016, runtime: 118, rating: 8.3, votes: 12000, genres: [SCIENCE_FICTION] },
  { id: 4, title: 'Letters to the Lighthouse', uk: 'Листи на маяк', year: 2009, runtime: 98, rating: 7.3, votes: 700, genres: [ROMANCE, DRAMA], tagline: 'A storm, a lamp and forty years of post that never reached the other shore.' },
  { id: 5, title: 'A Waltz in the Rain', uk: 'Вальс під дощем', year: 1958, runtime: 101, rating: 7.9, votes: 2100, genres: [ROMANCE] },
  { id: 6, title: 'Coffee for Two', uk: 'Кава на двох', year: 2011, runtime: 82, rating: 6.8, votes: 2600, genres: [ROMANCE, COMEDY] },
  { id: 7, title: 'The Endless Wedding', uk: 'Нескінченне весілля', year: 2003, runtime: 238, rating: 8.1, votes: 9500, genres: [ROMANCE] },
  { id: 8, title: 'My Neighbour the Cloud', uk: 'Мій сусід хмара', year: 2006, runtime: 88, rating: 7.8, votes: 2500, genres: [FAMILY] },
  { id: 9, title: 'Late Applause', uk: 'Пізні оплески', year: 2021, runtime: 95, rating: 6.9, votes: 1500, genres: [COMEDY] },
  { id: 10, title: 'One Stop Romance', uk: 'Роман на одну зупинку', year: 2018, runtime: 40, rating: 7.1, votes: 120, genres: [ROMANCE] },
  { id: 11, title: 'Moonlight Station', uk: 'Станція «Місяць»', year: 2012, runtime: 112, rating: 7.2, votes: 1100, genres: [ROMANCE] },
  { id: 12, title: '夜の映画館', year: 2001, runtime: 92, rating: 7.0, votes: 900, genres: [DRAMA] },
]

const PAGE_SIZE = 8
// What TMDB calls the film without a translation in English.
const ENGLISH_TITLES: Record<number, string> = { 12: 'The Night Cinema' }

function getTitle(film: Film, language: string) {
  if (language.startsWith('uk')) {
    return film.uk ?? film.title
  }

  return ENGLISH_TITLES[film.id] ?? film.title
}

function toSummary(film: Film, language: string) {
  return {
    id: film.id,
    title: getTitle(film, language),
    original_title: film.title,
    original_language: ENGLISH_TITLES[film.id] ? 'ja' : 'en',
    overview: `The story of ${getTitle(film, 'en')}.`,
    poster_path: `/poster-${film.id}.jpg`,
    backdrop_path: `/still-${film.id}.jpg`,
    release_date: `${film.year}-05-01`,
    vote_average: film.rating,
    vote_count: film.votes,
    genre_ids: film.genres,
  }
}

function toDetails(film: Film, language: string) {
  return {
    ...toSummary(film, language),
    tagline: film.tagline ?? 'Every seat has a story.',
    runtime: film.runtime,
    genres: GENRES.filter(genre => film.genres.includes(genre.id)),
    credits: {
      cast: [{ id: 1, name: 'Ada Reel', character: 'The usher', profile_path: null }],
      crew: [{ id: 2, name: 'Max Aperture', job: 'Director' }],
    },
    videos: {
      results: [
        { iso_639_1: 'en', key: 'trailer', name: 'Trailer', site: 'YouTube', type: 'Trailer', official: true },
      ],
    },
    translations: {
      translations: [{ iso_639_1: 'en', data: { title: getTitle(film, 'en') } }],
    },
  }
}

// The only service in the stand-in, in the United Kingdom, has every other film.
const REELFLIX = { provider_id: 8, provider_name: 'Reelflix', logo_path: '/logo.jpg' }
const isOnReelflix = (film: Film) => film.id % 2 === 0

function discover(params: URLSearchParams) {
  const number = (name: string, fallback: number) => Number(params.get(name) ?? fallback)
  const list = (name: string) => (params.get(name) ?? '').split(/[|,]/).filter(Boolean).map(Number)
  const wanted = list('with_genres')
  const unwanted = list('without_genres')
  const matchAll = params.get('with_genres')?.includes(',')
  const year = number('primary_release_year', 0)

  return FILMS.filter(
    film =>
      (!params.has('with_watch_providers') || isOnReelflix(film)) &&
      (wanted.length === 0 ||
        wanted[matchAll ? 'every' : 'some'](genre => film.genres.includes(genre))) &&
      !unwanted.some(genre => film.genres.includes(genre)) &&
      (!year || film.year === year) &&
      film.year >= Number((params.get('primary_release_date.gte') ?? '0').slice(0, 4)) &&
      film.year <= Number((params.get('primary_release_date.lte') ?? '9999').slice(0, 4)) &&
      film.rating >= number('vote_average.gte', 0) &&
      film.votes >= number('vote_count.gte', 0) &&
      film.votes <= number('vote_count.lte', Infinity) &&
      film.runtime >= number('with_runtime.gte', 0) &&
      // As loose as the real one, which lets through films hours too long.
      (film.runtime <= number('with_runtime.lte', Infinity) || film.runtime > 200),
  )
}

function answer(path: string, params: URLSearchParams): unknown {
  const language = params.get('language') ?? 'en'
  const toPage = (films: Film[]) => {
    const page = Number(params.get('page') ?? 1)

    return {
      page,
      total_pages: Math.ceil(films.length / PAGE_SIZE),
      results: films
        .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
        .map(film => toSummary(film, language)),
    }
  }

  if (path === '/discover/movie') {
    return toPage(discover(params))
  }

  if (path === '/search/movie') {
    const query = (params.get('query') ?? '').toLowerCase()

    return toPage(FILMS.filter(film => getTitle(film, language).toLowerCase().includes(query)))
  }

  if (path === '/genre/movie/list') {
    return { genres: GENRES }
  }

  if (path === '/watch/providers/movie') {
    return { results: params.get('watch_region') === 'GB' ? [REELFLIX] : [] }
  }

  if (path === '/watch/providers/regions') {
    return { results: ['GB', 'UA', 'US'].map(code => ({ iso_3166_1: code })) }
  }

  const [, id, part] = /^\/movie\/(\d+)(?:\/(.+))?$/.exec(path) ?? []
  const film = FILMS.find(item => item.id === Number(id))

  if (!film) {
    return undefined
  }

  switch (part) {
    case undefined:
      return toDetails(film, language)
    case 'videos':
      return toDetails(film, language).videos
    case 'release_dates':
      return { results: [] }
    case 'watch/providers':
      return {
        results: {
          GB: {
            link: 'https://www.themoviedb.org/movie/1/watch',
            [isOnReelflix(film) ? 'flatrate' : 'rent']: [REELFLIX],
          },
        },
      }
    default:
      return undefined
  }
}

const PICTURE =
  '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><rect width="1280" height="720" fill="#456"/></svg>'

function answerApi(route: Route) {
  const url = new URL(route.request().url())
  const json = answer(url.pathname.replace(/^\/3/, ''), url.searchParams)

  return json === undefined
    ? route.fulfill({ status: 404, json: { success: false } })
    : route.fulfill({ json })
}

// Answers everything the site asks of the outside world. YouTube is out of
// reach, as it is for some visitors.
export async function fakeInternet(page: Page) {
  await page.route(
    url => url.hostname !== 'localhost',
    route => route.abort(),
  )
  await page.route('https://api.themoviedb.org/**', answerApi)
  await page.route('https://image.tmdb.org/**', route =>
    route.fulfill({ contentType: 'image/svg+xml', body: PICTURE }),
  )
}

// TMDB is down, until the function this returns is called.
export async function breakTmdb(page: Page) {
  const fail = (route: Route) => route.fulfill({ status: 500 })

  await page.route('https://api.themoviedb.org/**', fail)

  // Only this handler: the stand-in stays.
  return () => page.unroute('https://api.themoviedb.org/**', fail)
}
