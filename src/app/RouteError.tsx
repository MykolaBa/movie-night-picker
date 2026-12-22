import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { NotFoundPage } from '@/pages/not-found/NotFoundPage'
import { usePageTitle } from '@/shared/hooks/usePageTitle'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { useText } from '@/shared/i18n'

// Shown inside the layout when a page fails to render or its code fails to
// load (for example after a new deploy), so the header stays usable.
export function RouteError() {
  const text = useText()
  const error = useRouteError()

  usePageTitle(text.errors.page)

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />
  }

  return (
    <EmptyState title={text.errors.page} text={text.errors.pageText}>
      <Button onClick={() => window.location.reload()}>{text.errors.reload}</Button>
    </EmptyState>
  )
}
