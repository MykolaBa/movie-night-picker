import { Link } from 'react-router-dom'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { EmptyState } from '@/shared/ui/EmptyState'

export function NotFoundPage() {
  return (
    <EmptyState title="Page not found" text="This page does not exist.">
      <Link to="/" className={buttonStyles('primary')}>
        Browse movies
      </Link>
    </EmptyState>
  )
}
