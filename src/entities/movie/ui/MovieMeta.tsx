import { Fragment } from 'react'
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

  const parts = [
    ...items.map(item => ({
      key: item.text,
      wide: item.wide,
      node: <span className={tone.fact}>{item.text}</span>,
    })),
    ...(ratingText
      ? [
          {
            key: 'rating',
            wide: false,
            node: (
              <span className={cn('flex items-center gap-1', tone.rating)}>
                <StarIcon className={tone.star} />
                {ratingText}
              </span>
            ),
          },
        ]
      : []),
  ]

  return (
    <p
      className={cn(
        'flex items-center font-mono text-xs uppercase',
        wrap && 'flex-wrap',
        variant === 'eyebrow'
          ? 'gap-x-3 gap-y-1 tracking-[0.18em]'
          : 'gap-x-2 tracking-[0.12em]',
        className,
      )}
    >
      {label && <span className={onImage ? 'text-gold' : 'text-accent'}>{label}</span>}

      {parts.map((part, index) => (
        <Fragment key={part.key}>
          {(index > 0 || label) && (
            <span aria-hidden="true" className={cn(tone.rest, part.wide && 'max-sm:hidden')}>
              —
            </span>
          )}
          <span className={cn('flex items-center', part.wide && 'max-sm:hidden')}>
            {part.node}
          </span>
        </Fragment>
      ))}
    </p>
  )
}
