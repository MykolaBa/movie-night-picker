import { Link, NavLink, Outlet } from 'react-router-dom'
import { useFavorites } from '../store/favorites'

export function Layout() {
  const favoritesCount = useFavorites().length

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5">
          <Link to="/" className="text-2xl font-bold">
            Movie Night <span className="text-amber-400">Picker</span>
          </Link>

          <NavLink
            to="/watchlist"
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 font-semibold transition hover:text-amber-400 ${
                isActive ? 'text-amber-400' : 'text-slate-300'
              }`
            }
          >
            ♥ Watchlist
            {favoritesCount > 0 && (
              <span className="ml-2 rounded-full bg-amber-400 px-2 py-0.5 text-xs text-slate-950">
                {favoritesCount}
              </span>
            )}
          </NavLink>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
