import type { SelectHTMLAttributes } from 'react'

export function Select({
  className = '',
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`h-10 min-w-0 cursor-pointer rounded-full bg-surface px-3 text-sm font-medium text-ink ring-1 ring-line hover:ring-accent ${className}`}
      {...props}
    />
  )
}
