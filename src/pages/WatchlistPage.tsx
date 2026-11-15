import { Link } from 'react-router-dom'
import { MovieGrid } from '../components/MovieGrid'
import { buttonStyles } from '../components/ui/buttonStyles'
import { Container } from '../components/ui/Container'
import { EmptyState } from '../components/ui/EmptyState'
import { useFavorites } from '../store/favorites'

export function WatchlistPage() {
  const favorites = useFavorites()

  if (favorites.length === 0) {
    return (
      <EmptyState
        title="Your watchlist is empty"
        text="Tap the heart on any movie to save it for later."
      >
        <Link to="/" className={buttonStyles('primary')}>
          Browse movies
        </Link>
      </EmptyState>
    )
  }

  return (
    <Container className="py-8">
      <h1 className="mb-6 font-display text-4xl tracking-wide sm:text-5xl">
        Your watchlist
        <span className="ml-3 text-muted">{favorites.length}</span>
      </h1>

      <MovieGrid movies={favorites} />
    </Container>
  )
}
