import { cn } from '@/shared/lib/cn'
import { ApertureIcon } from '@/shared/ui/icons'

interface Props {
  className?: string
  // Only the mark on phones, where the header has no room for the name.
  compact?: boolean
}

// The aperture mark turns a sixth of a revolution when its link is hovered,
// like a lens being stopped down.
export function Logo({ className = '', compact = false }: Props) {
  return (
    <span className={`group/logo inline-flex items-center gap-2.5 align-top ${className}`}>
      <ApertureIcon className="shrink-0 text-[1.1em] text-accent transition-transform duration-700 ease-out group-hover/logo:rotate-60" />
      {/* The narrowest phones have no room for the name on any page. */}
      <span
        className={cn('type-brand truncate', compact ? 'max-sm:sr-only' : 'max-[21rem]:sr-only')}
      >
        Movie Night{' '}
        {/* Phones show the mark and the first two words only. */}
        <span className="text-accent max-sm:hidden">Picker</span>
      </span>
    </span>
  )
}
