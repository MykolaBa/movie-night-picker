import { Link } from 'react-router-dom'
import { usePageTitle } from '@/shared/hooks/usePageTitle'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { EmptyState } from '@/shared/ui/EmptyState'

export function NotFoundPage() {
  usePageTitle('Page not found')

  return (
    <EmptyState title="Page not found" text="This page does not exist.">
      <Link to="/" className={buttonStyles()}>
        Browse movies
      </Link>
    </EmptyState>
  )
}
