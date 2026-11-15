import type { ReactNode } from 'react'

interface Props {
  title: string
  text?: string
  children?: ReactNode
}

export function EmptyState({ title, text, children }: Props) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
      <h2 className="font-display text-4xl tracking-wide">{title}</h2>
      {text && <p className="mt-2 text-muted">{text}</p>}
      {children && <div className="mt-6">{children}</div>}
    </div>
  )
}
