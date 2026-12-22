import type { Movie, Video } from '@/entities/movie/model'

let nextId = 1

// A film with sensible defaults; tests set only the fields they check.
export function movie(fields: Partial<Movie> = {}): Movie {
  return {
    id: nextId++,
    title: 'Film',
    overview: '',
    posterPath: null,
    backdropPath: null,
    releaseDate: '2000-01-01',
    rating: 5,
    genreIds: [],
    ...fields,
  }
}

export function video(fields: Partial<Video> = {}): Video {
  return {
    language: 'en',
    key: 'key',
    name: 'Video',
    site: 'YouTube',
    type: 'Trailer',
    official: false,
    ...fields,
  }
}
