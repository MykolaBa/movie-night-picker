import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { NotFoundPage } from '@/pages/not-found/NotFoundPage'
import { usePageTitle } from '@/shared/hooks/usePageTitle'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'

// Shown inside the layout when a page fails to render or its code fails to
// load (for example after a new deploy), so the header stays usable.
export function RouteError() {
  const error = useRouteError()

  usePageTitle('Something went wrong')

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />
  }

  return (
    <EmptyState title="Something went wrong" text="This page could not be shown.">
      <Button onClick={() => window.location.reload()}>Reload the page</Button>
    </EmptyState>
  )
}
