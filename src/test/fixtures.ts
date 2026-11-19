import type { Movie, Video } from '@/entities/movie/model'

let nextId = 1

// A film with sensible defaults; tests set only the fields they check.
export function movie(fields: Partial<Movie> = {}): Movie {
  return {
    id: nextId++,
    title: 'Film',
    overview: '',
    poster_path: null,
    backdrop_path: null,
    release_date: '2000-01-01',
    vote_average: 5,
    genre_ids: [],
    ...fields,
  }
}

export function video(fields: Partial<Video> = {}): Video {
  return {
    id: String(nextId++),
    key: 'key',
    name: 'Video',
    site: 'YouTube',
    type: 'Trailer',
    official: false,
    ...fields,
  }
}
