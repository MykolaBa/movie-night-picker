import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  getPopularMovies,
  MissingApiKeyError,
  searchMovies,
} from '../api/tmdb'
import { ErrorMessage } from '../components/ErrorMessage'
import { MovieCard, MovieCardSkeleton } from '../components/MovieCard'
import { MOVIE_GRID } from '../components/movieGrid'
import { useDebounce } from '../hooks/useDebounce'

const SKELETONS = Array.from({ length: 10 }, (_, index) => index)

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlQuery = searchParams.get('q') ?? ''
  const [input, setInput] = useState(urlQuery)
  const query = useDebounce(input.trim())

  useEffect(() => {
    if (query !== urlQuery) {
      setSearchParams(query ? { q: query } : {}, { replace: true })
    }
  }, [query, urlQuery, setSearchParams])

  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ['movies', query],
    queryFn: ({ signal }) =>
      query ? searchMovies(query, signal) : getPopularMovies(signal),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, err) =>
      !(err instanceof MissingApiKeyError) && failureCount < 2,
  })

  const movies = data?.results ?? []

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-lg font-semibold text-slate-300">
          {query ? `Results for “${query}”` : 'Popular right now'}
        </h1>

        <input
          type="search"
          value={input}
          onChange={event => setInput(event.target.value)}
          placeholder="Search movies…"
          aria-label="Search movies"
          className="w-full rounded-lg bg-slate-900 px-4 py-2 outline-none ring-1 ring-slate-700 placeholder:text-slate-500 focus:ring-2 focus:ring-amber-400 sm:w-80"
        />
      </div>

      {isPending && (
        <div className={MOVIE_GRID} aria-busy="true">
          {SKELETONS.map(index => (
            <MovieCardSkeleton key={index} />
          ))}
        </div>
      )}

      {error && <ErrorMessage error={error} onRetry={() => refetch()} />}

      {!isPending && !error && movies.length === 0 && (
        <p className="py-16 text-center text-slate-400">
          No movies found. Try a different title.
        </p>
      )}

      {!error && movies.length > 0 && (
        <div
          className={`${MOVIE_GRID} transition-opacity ${isFetching ? 'opacity-60' : ''}`}
        >
          {movies.map(movie => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </>
  )
}
