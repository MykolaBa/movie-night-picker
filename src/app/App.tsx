import { Link, Route, Routes } from 'react-router-dom'
import { Layout } from '@/widgets/layout/Layout'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { EmptyState } from '@/shared/ui/EmptyState'
import { HomePage } from '@/pages/home/HomePage'
import { MoviePage } from '@/pages/movie/MoviePage'
import { WatchlistPage } from '@/pages/watchlist/WatchlistPage'

function NotFoundPage() {
  return (
    <EmptyState title="Page not found" text="This page does not exist.">
      <Link to="/" className={buttonStyles('primary')}>
        Browse movies
      </Link>
    </EmptyState>
  )
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/movie/:movieId" element={<MoviePage />} />
        <Route path="/watchlist" element={<WatchlistPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
