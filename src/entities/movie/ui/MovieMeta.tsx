import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { formatRating } from '@/shared/lib/format'
import { StarIcon } from '@/shared/ui/icons'

// One fact in the line. `wide` facts are left out on phones.
type Fact = string | null | undefined | false | { text: string | null; wide?: boolean }

interface Props {
  // A gold lead-in, such as "Now showing".
  label?: string
  facts: Fact[]
  rating?: number | null
  // "eyebrow": the spaced-out line above a title. "inline": under a title.
  variant?: 'eyebrow' | 'inline'
  // Over a picture, colours are fixed instead of following the theme.
  onImage?: boolean
  // Off where the line must stay on one row (next to a card title).
  wrap?: boolean
  className?: string
}

const TONES = {
  page: { fact: 'text-muted', rest: 'text-muted', rating: 'text-ink', star: 'text-accent' },
  image: { fact: 'text-white/70', rest: 'text-white/40', rating: 'text-white', star: 'text-gold' },
}

// The film's details written like a timecode: "2010 — 2h 28m — ★ 8.4".
export function MovieMeta({
  label,
  facts,
  rating,
  variant = 'inline',
  onImage = false,
  wrap = true,
  className,
}: Props) {
  const tone = TONES[onImage ? 'image' : 'page']
  const ratingText = formatRating(rating)
  const items = facts
    .map(fact => (typeof fact === 'object' && fact ? fact : { text: fact || null }))
    .filter((fact): fact is { text: string; wide?: boolean } => Boolean(fact.text))

  return (
    // Every part starts with a dash, and the row is pulled left by the width
    // of one, so the first dash of each line falls outside and is clipped.
    // However the line wraps, none is left hanging at its edge.
    <p
      className={cn(
        'overflow-x-clip',
        variant === 'eyebrow' ? 'type-label' : 'type-meta',
        className,
      )}
    >
      <span
        className={cn(
          'flex items-center',
          wrap && 'flex-wrap',
          variant === 'eyebrow' ? '-ml-9 gap-y-1' : '-ml-7 gap-y-0.5',
        )}
      >
        {label && (
          // On phones the caption takes a line of its own above the facts.
          <Part variant={variant} dash={tone.rest} className="max-sm:basis-full">
            <span className={onImage ? 'text-gold' : 'text-accent'}>{label}</span>
          </Part>
        )}

        {items.map(item => (
          <Part
            key={item.text}
            variant={variant}
            dash={tone.rest}
            className={cn(item.wide && 'max-sm:hidden')}
          >
            <span className={tone.fact}>{item.text}</span>
          </Part>
        ))}

        {ratingText && (
          <Part variant={variant} dash={tone.rest}>
            <span className={cn('flex items-center gap-1', tone.rating)}>
              <StarIcon className={tone.star} />
              {ratingText}
            </span>
          </Part>
        )}
      </span>
    </p>
  )
}

interface PartProps {
  variant: 'eyebrow' | 'inline'
  // Colour of the dash.
  dash: string
  className?: string
  children: ReactNode
}

// One fact with the dash before it. The dash's box is as wide as the row's
// negative margin.
function Part({ variant, dash, className, children }: PartProps) {
  return (
    <span className={cn('flex items-center', className)}>
      <span
        aria-hidden="true"
        className={cn('shrink-0 text-center tracking-normal', variant === 'eyebrow' ? 'w-9' : 'w-7', dash)}
      >
        —
      </span>
      {children}
    </span>
  )
}
