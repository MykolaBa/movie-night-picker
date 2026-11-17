const BASE =
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition disabled:cursor-not-allowed disabled:opacity-50'

const VARIANTS = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'bg-surface text-ink ring-1 ring-line hover:ring-accent',
  // Icon buttons in bars and lists: only the colour changes on hover, the
  // same quiet response as the header's Watchlist link.
  ghost: 'text-muted hover:text-ink',
}

const SIZES = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5',
  icon: 'h-10 w-10 text-lg',
}

export type ButtonVariant = keyof typeof VARIANTS
export type ButtonSize = keyof typeof SIZES

// Shared by <Button> and by links that should look like buttons.
export function buttonStyles(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className = '',
) {
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`
}
