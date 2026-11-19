import { useRef, useState } from 'react'
import type { Key, ReactNode } from 'react'
import { useGlidingHighlight } from '@/shared/hooks/useGlidingHighlight'
import { cn } from '@/shared/lib/cn'

interface Props<T> {
  items: T[]
  getKey: (item: T) => Key
  // `onFocus` goes on the row's link or button, so keyboard focus moves
  // the highlight the same way the mouse does.
  renderItem: (item: T, index: number, onFocus: () => void) => ReactNode
  className?: string
  itemClassName?: string
}

// A list in which one highlight glides from row to row under the mouse or
// keyboard focus, and fades out when neither is on the list.
export function GlidingList<T>({
  items,
  getKey,
  renderItem,
  className,
  itemClassName,
}: Props<T>) {
  const listRef = useRef<HTMLUListElement>(null)
  const highlightRef = useRef<HTMLLIElement>(null)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  useGlidingHighlight(listRef, highlightRef, hoveredIndex, items)

  return (
    <ul
      ref={listRef}
      onPointerLeave={() => setHoveredIndex(null)}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setHoveredIndex(null)
        }
      }}
      className={cn('relative', className)}
    >
      <li
        ref={highlightRef}
        role="none"
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 rounded-xl bg-raised transition-[transform,height,opacity] duration-200 ease-out',
          hoveredIndex === null ? 'opacity-0' : 'opacity-100',
        )}
      />

      {items.map((item, index) => (
        <li
          key={getKey(item)}
          data-index={index}
          // Move, not enter: a list scrolling under a resting mouse must
          // not drag the highlight along.
          onPointerMove={() => setHoveredIndex(index)}
          className={cn('relative', itemClassName)}
        >
          {renderItem(item, index, () => setHoveredIndex(index))}
        </li>
      ))}
    </ul>
  )
}
