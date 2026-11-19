import type { Key, ReactNode, Ref } from 'react'
import { cn } from '@/shared/lib/cn'
import { Container } from './Container'

// How the content sits in the frame. Padding keeps it clear of the bars and
// the header. Each layout is complete on its own, so no classes compete.
const LAYOUTS = {
  // Everything stands on the bottom edge.
  bottom: 'flex-col justify-end pb-[calc(var(--bar)+2.5rem)] pt-24',
  // Title block hangs from the top, controls stand on the bottom.
  spread:
    'flex-col justify-between pb-[calc(var(--bar)+2rem)] pt-24 sm:pt-[calc(var(--bar)+3rem)]',
  // A poster beside the text, both on the bottom edge.
  row: 'flex-row items-end justify-end gap-8 pb-[calc(var(--bar)+2.5rem)] pt-24 lg:gap-12',
}

interface Props {
  ref?: Ref<HTMLElement>
  // CSS height of the whole frame, bars included.
  height: string
  image?: string | null
  // Changing it fades the new image in.
  imageKey?: Key
  // A layer drawn over the image, such as a playing trailer.
  media?: ReactNode
  layout?: keyof typeof LAYOUTS
  children: ReactNode
}

// The cinemascope frame shared by the home, movie and watchlist pages: a
// picture with black letterbox bars above and below that close in when it
// appears. --bar is the height of a bar: exactly the header's height, so
// the header sits in the top one. Phones get no bars.
//
// The frame is dark in both themes, so its text stays white.
export function LetterboxHero({
  ref,
  height,
  image,
  imageKey,
  media,
  layout = 'bottom',
  children,
}: Props) {
  return (
    <section
      ref={ref}
      className="relative flex flex-col overflow-hidden bg-black text-white [--bar:0px] sm:[--bar:4rem]"
      style={{ height }}
    >
      {image && (
        <img
          key={imageKey}
          src={image}
          alt=""
          // One pixel past every edge: at fractional widths (Windows display
          // scaling) a scaled image can show a light seam along its edge.
          className="absolute -inset-px size-[calc(100%+2px)] max-w-none animate-pop object-cover object-top"
        />
      )}

      {media}

      <div className="absolute inset-0 bg-linear-to-r from-black/90 via-black/50 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-linear-to-t from-black/75 to-transparent" />
      {/* Phones have no top bar, so the see-through header needs a shade. */}
      <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/70 to-transparent sm:hidden" />

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-(--bar) origin-top animate-letterbox bg-black"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-(--bar) origin-bottom animate-letterbox bg-black"
      />

      <Container
        className={cn('relative flex min-h-0 flex-1', LAYOUTS[layout])}
      >
        {children}
      </Container>
    </section>
  )
}
