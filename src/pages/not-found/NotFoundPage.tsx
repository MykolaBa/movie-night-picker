import { Link } from 'react-router-dom'
import { usePageTitle } from '@/shared/hooks/usePageTitle'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { EmptyState } from '@/shared/ui/EmptyState'
import { useText } from '@/shared/i18n'

export function NotFoundPage() {
  const text = useText()
  usePageTitle(text.errors.notFound)

  return (
    <EmptyState title={text.errors.notFound} text={text.errors.notFoundText}>
      <Link to="/" className={buttonStyles()}>
        {text.errors.browse}
      </Link>
    </EmptyState>
  )
}
