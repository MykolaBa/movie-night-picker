import { Link, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { MoviePage } from './pages/MoviePage'
import { WatchlistPage } from './pages/WatchlistPage'

function NotFoundPage() {
  return (
    <div className="py-16 text-center text-slate-400">
      <p className="mb-4">Page not found.</p>
      <Link to="/" className="font-semibold text-amber-400 hover:underline">
        Browse movies
      </Link>
    </div>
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
