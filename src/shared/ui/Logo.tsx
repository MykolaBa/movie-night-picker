import { ApertureIcon } from '@/shared/ui/icons'

interface Props {
  className?: string
}

// The aperture mark turns a sixth of a revolution when its link is hovered,
// like a lens being stopped down.
export function Logo({ className = '' }: Props) {
  return (
    <span className={`group/logo inline-flex items-center gap-2.5 ${className}`}>
      <ApertureIcon className="shrink-0 text-[1.1em] text-accent transition-transform duration-700 ease-out group-hover/logo:rotate-60" />
      <span className="truncate font-display tracking-[0.06em]">
        Movie Night{' '}
        {/* Phones show the mark and the first two words only. */}
        <span className="text-accent max-sm:hidden">Picker</span>
      </span>
    </span>
  )
}
