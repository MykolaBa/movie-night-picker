import { cn } from '@/shared/lib/cn'

const BASE =
  'inline-flex shrink-0 cursor-pointer items-center justify-center font-semibold transition duration-160 ease-settle motion-safe:not-aria-disabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50'

const VARIANTS = {
  // Follow the theme: for buttons on the page itself.
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'bg-surface text-ink ring-1 ring-line hover:ring-accent',
  // Over content that shows through it (a list row with a preview).
  frosted: 'bg-raised/60 text-accent ring-1 ring-line backdrop-blur-md hover:text-ink hover:ring-accent',
  // Icon buttons in bars and lists: only the colour changes on hover, the
  // same quiet response as the header's Watchlist link.
  ghost: 'text-muted hover:text-ink',
  // Fixed colours: for buttons over a picture, which is dark in both themes.
  'ghost-on-image': 'text-white/60 hover:text-white',
  cta: 'bg-gold text-black shadow-[0_8px_30px_-8px] shadow-gold/60 hover:bg-gold-light',
  paper: 'bg-paper-ink text-paper hover:bg-paper-ink/85',
  glass: 'bg-white/10 text-white ring-1 ring-white/20 backdrop-blur-md hover:bg-white/20',
  // For small buttons on pictures nothing shades, light ones too.
  tinted: 'bg-black/55 text-white ring-1 ring-white/25 backdrop-blur-md hover:bg-black/75',
}

const SIZES = {
  sm: 'h-9 gap-2 px-4 text-sm',
  md: 'h-11 gap-2 px-5',
  // Padding and gap come from LARGE_ICON below.
  lg: 'h-12',
  icon: 'h-10 w-10 text-lg',
  'icon-sm': 'h-9 w-9 text-lg',
  'icon-lg': 'h-12 w-12 text-xl',
}

// A large button with an icon sits a little closer to the icon's side and
// further from the label, which looks more even than equal padding. Each
// entry sets its own padding, so no two classes compete.
const LARGE_ICON = {
  none: 'gap-2 px-6',
  start: 'gap-3 pl-5 pr-6',
  end: 'gap-3 pl-6 pr-5',
}

const SHAPES = {
  pill: 'rounded-full',
  // Inside panels with 24px corners (12px of padding, so 12px corners).
  rounded: 'rounded-xl',
}

export type ButtonVariant = keyof typeof VARIANTS
export type ButtonSize = keyof typeof SIZES
export type ButtonShape = keyof typeof SHAPES
export type ButtonIcon = keyof typeof LARGE_ICON

export interface ButtonStyleOptions {
  variant?: ButtonVariant
  size?: ButtonSize
  shape?: ButtonShape
  // Which side a large button's icon is on.
  icon?: ButtonIcon
  // Extra classes for layout and effects (margins, group names). Colours,
  // sizes and corners come from the options above: plain class lists do not
  // override each other reliably.
  className?: string
}

// Shared by <Button> and by links that should look like buttons.
export function buttonStyles({
  variant = 'primary',
  size = 'md',
  shape = 'pill',
  icon = 'none',
  className,
}: ButtonStyleOptions = {}) {
  return cn(
    BASE,
    VARIANTS[variant],
    SIZES[size],
    size === 'lg' && LARGE_ICON[icon],
    SHAPES[shape],
    className,
  )
}
