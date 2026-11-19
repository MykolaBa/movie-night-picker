import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

const WIDTHS = {
  wide: 'max-w-7xl',
  // Single-column lists that read better narrower.
  narrow: 'max-w-5xl',
}

interface Props {
  children: ReactNode
  width?: keyof typeof WIDTHS
  className?: string
}

export function Container({ children, width = 'wide', className }: Props) {
  return (
    <div className={cn('mx-auto w-full px-4 sm:px-6', WIDTHS[width], className)}>
      {children}
    </div>
  )
}
