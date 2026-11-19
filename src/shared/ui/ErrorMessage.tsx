import { MissingApiKeyError } from '@/entities/movie/api'
import { Button } from '@/shared/ui/Button'

interface Props {
  error: Error
  onRetry: () => void
}

export function ErrorMessage({ error, onRetry }: Props) {
  return (
    <div
      role="alert"
      className="rounded-2xl bg-surface p-8 text-center ring-1 ring-danger/40"
    >
      {error instanceof MissingApiKeyError ? (
        <p>
          TMDB API key is missing. Copy <code>.env.example</code> to{' '}
          <code>.env</code>, set <code>VITE_TMDB_API_KEY</code> and restart the
          dev server.
        </p>
      ) : (
        <>
          <p className="mb-4">Something went wrong while loading movies.</p>
          <Button onClick={onRetry}>Try again</Button>
        </>
      )}
    </div>
  )
}
