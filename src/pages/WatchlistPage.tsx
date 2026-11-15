import { Link } from 'react-router-dom'
import { MovieCard } from '../components/MovieCard'
import { MOVIE_GRID } from '../components/movieGrid'
import { useFavorites } from '../store/favorites'

export function WatchlistPage() {
  const favorites = useFavorites()

  return (
    <>
      <h1 className="mb-6 text-lg font-semibold text-slate-300">
        Your watchlist
      </h1>

      {favorites.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <p className="mb-4">
            Nothing here yet. Tap ♡ on a movie to save it for later.
          </p>
          <Link to="/" className="font-semibold text-amber-400 hover:underline">
            Browse movies
          </Link>
        </div>
      ) : (
        <div className={MOVIE_GRID}>
          {favorites.map(movie => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </>
  )
}
