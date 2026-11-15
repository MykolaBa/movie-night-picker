import { MissingApiKeyError } from '../api/tmdb'

interface Props {
  error: Error
  onRetry: () => void
}

export function ErrorMessage({ error, onRetry }: Props) {
  return (
    <div
      role="alert"
      className="rounded-xl bg-slate-900 p-6 text-center ring-1 ring-red-500/40"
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
          <button
            type="button"
            onClick={onRetry}
            className="rounded-lg bg-amber-400 px-4 py-2 font-semibold text-slate-950 hover:bg-amber-300"
          >
            Try again
          </button>
        </>
      )}
    </div>
  )
}
