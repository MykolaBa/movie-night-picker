import { cn } from '@/shared/lib/cn'

const BASE =
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition disabled:cursor-not-allowed disabled:opacity-50'

const VARIANTS = {
  // Follow the theme: for buttons on the page itself.
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'bg-surface text-ink ring-1 ring-line hover:ring-accent',
  // Icon buttons in bars and lists: only the colour changes on hover, the
  // same quiet response as the header's Watchlist link.
  ghost: 'text-muted hover:text-ink',
  // Fixed colours: for buttons over a picture, which is dark in both themes.
  cta: 'bg-gold text-black shadow-[0_8px_30px_-8px] shadow-gold/60 hover:bg-gold-light',
  glass: 'bg-white/10 text-white ring-1 ring-white/20 backdrop-blur-md hover:bg-white/20',
}

const SIZES = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5',
  lg: 'h-12 px-6',
  icon: 'h-10 w-10 text-lg',
  'icon-sm': 'h-9 w-9 text-lg',
  'icon-lg': 'h-12 w-12 text-xl',
}

export type ButtonVariant = keyof typeof VARIANTS
export type ButtonSize = keyof typeof SIZES

// Shared by <Button> and by links that should look like buttons. Classes
// passed in className win over the variant's, thanks to cn().
export function buttonStyles(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
) {
  return cn(BASE, VARIANTS[variant], SIZES[size], className)
}
