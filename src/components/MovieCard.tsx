import { Link } from 'react-router-dom'
import { POSTER_URL } from '../api/tmdb'
import type { Movie } from '../api/tmdb'
import { FavoriteButton } from './FavoriteButton'

interface Props {
  movie: Movie
}

export function MovieCard({ movie }: Props) {
  const year = movie.release_date ? movie.release_date.slice(0, 4) : '—'
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null

  return (
    <article className="group relative overflow-hidden rounded-xl bg-slate-900 ring-1 ring-slate-800 transition hover:ring-amber-400/60">
      <Link to={`/movie/${movie.id}`} className="block">
        <div className="relative aspect-[2/3] overflow-hidden bg-slate-800">
          {movie.poster_path ? (
            <img
              src={POSTER_URL + movie.poster_path}
              alt={`${movie.title} poster`}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-4 text-center text-sm text-slate-500">
              No poster
            </div>
          )}

          {rating && (
            <span className="absolute left-2 top-2 rounded-md bg-slate-950/80 px-2 py-1 text-xs font-semibold text-amber-400">
              ★ {rating}
            </span>
          )}
        </div>

        <div className="p-3">
          <h2 className="truncate font-semibold" title={movie.title}>
            {movie.title}
          </h2>
          <p className="text-sm text-slate-400">{year}</p>
        </div>
      </Link>

      <FavoriteButton movie={movie} className="absolute right-2 top-2" />
    </article>
  )
}

export function MovieCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl bg-slate-900 ring-1 ring-slate-800">
      <div className="aspect-[2/3] bg-slate-800" />
      <div className="space-y-2 p-3">
        <div className="h-4 w-3/4 rounded bg-slate-800" />
        <div className="h-3 w-1/4 rounded bg-slate-800" />
      </div>
    </div>
  )
}
