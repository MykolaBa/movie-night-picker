import { Fragment } from 'react'
import { cn } from '@/shared/lib/cn'

interface Props {
  // [role, name] pairs, like closing credits. Empty names are left out.
  items: [string, string | null | undefined][]
  // Centred on a dash between the columns, as in the footer.
  centered?: boolean
  className?: string
}

// A list of credits in the monospace timecode style.
export function CreditsList({ items, centered = false, className }: Props) {
  const credits = items.filter((item): item is [string, string] => Boolean(item[1]))

  if (credits.length === 0) {
    return null
  }

  return (
    <dl
      className={cn(
        'grid gap-y-2 font-mono text-xs',
        centered
          ? 'grid-cols-[1fr_auto_1fr] gap-x-4'
          : 'grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3',
        className,
      )}
    >
      {credits.map(([role, name]) => (
        <Fragment key={role}>
          <dt
            className={cn(
              'uppercase tracking-[0.18em] text-muted',
              centered && 'text-right',
            )}
          >
            {role}
          </dt>
          {centered && (
            <span aria-hidden="true" className="text-line">
              —
            </span>
          )}
          <dd className={cn('text-ink', centered && 'text-left')}>{name}</dd>
        </Fragment>
      ))}
    </dl>
  )
}
