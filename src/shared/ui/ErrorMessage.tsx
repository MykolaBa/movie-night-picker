import { MissingApiKeyError } from '@/shared/api/tmdb'
import { Button } from '@/shared/ui/Button'
import { useText } from '@/shared/i18n'

interface Props {
  error: Error
  onRetry: () => void
}

export function ErrorMessage({ error, onRetry }: Props) {
  const text = useText()
  return (
    <div
      role="alert"
      className="rounded-2xl bg-surface p-8 text-center ring-1 ring-danger/40"
    >
      {error instanceof MissingApiKeyError ? (
        // Only a developer sees this, so it is not translated.
        <p lang="en">
          TMDB API key is missing. Copy <code>.env.example</code> to{' '}
          <code>.env</code>, set <code>VITE_TMDB_API_KEY</code> and restart the
          dev server.
        </p>
      ) : (
        <>
          <p className="mb-4">{text.errors.loading}</p>
          <Button onClick={onRetry}>{text.errors.tryAgain}</Button>
        </>
      )}
    </div>
  )
}
