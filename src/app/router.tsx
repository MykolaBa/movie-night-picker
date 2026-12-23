import { createBrowserRouter } from 'react-router-dom'
import type { RouteHandle } from '@/widgets/layout/routeHandle'
import { Layout } from '@/widgets/layout/Layout'
import { HomePage } from '@/pages/home/HomePage'
import { NotFoundPage } from '@/pages/not-found/NotFoundPage'
import { RouteError } from './RouteError'

// Every page in one place. The home page ships with the first load; the
// others are fetched when first opened.
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        // Pathless: errors render inside the layout, under the header.
        errorElement: <RouteError />,
        children: [
          {
            path: '/',
            element: <HomePage />,
            handle: { hero: 'always' } satisfies RouteHandle,
          },
          {
            path: '/movie/:movieId',
            handle: { hero: 'always', filmTitle: true } satisfies RouteHandle,
            lazy: () =>
              import('@/pages/movie/MoviePage').then(module => ({
                Component: module.MoviePage,
              })),
          },
          {
            path: '/watchlist',
            handle: { hero: 'with-saved' } satisfies RouteHandle,
            lazy: () =>
              import('@/pages/watchlist/WatchlistPage').then(module => ({
                Component: module.WatchlistPage,
              })),
          },
          {
            path: '/pick',
            handle: { hero: 'with-bill' } satisfies RouteHandle,
            lazy: () =>
              import('@/pages/pick/PickPage').then(module => ({
                Component: module.PickPage,
              })),
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
], {
  // The site's path prefix from vite.config.ts ("/" in dev,
  // "/movie-night-picker/" on GitHub Pages), without the trailing slash.
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
})
