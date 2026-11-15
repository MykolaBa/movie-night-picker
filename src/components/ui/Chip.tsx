import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  active?: boolean
  onClick?: () => void
}

// Clickable when onClick is passed, a plain label otherwise.
export function Chip({ children, active = false, onClick }: Props) {
  const className = `inline-flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-medium transition ${
    active
      ? 'bg-accent text-on-accent'
      : 'bg-surface text-muted ring-1 ring-line'
  }`

  if (!onClick) {
    return <span className={className}>{children}</span>
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`${className} cursor-pointer ${active ? '' : 'hover:text-ink hover:ring-accent'}`}
    >
      {children}
    </button>
  )
}
