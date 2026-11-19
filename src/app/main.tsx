import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import '@/app/styles/index.css'
import { router } from '@/app/router'
import { shouldRetry } from '@/shared/api/tmdb'

// Defaults for every query: TMDB data stays fresh for five minutes, and
// failures that a retry cannot fix (missing key, 404) are not retried.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 5 * 60 * 1000, retry: shouldRetry },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
