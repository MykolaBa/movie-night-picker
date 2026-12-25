import type { Key, ReactNode, Ref } from 'react'
import { cn } from '@/shared/lib/cn'
import { Container } from './Container'

// How the content sits in the frame. Padding keeps it clear of the bars and
// the header. Each layout is complete on its own, so no classes compete.
const LAYOUTS = {
  // Everything stands on the bottom edge.
  bottom: 'flex-col justify-end pb-26 pt-24',
  // Title block hangs from the top, controls stand on the bottom.
  spread: 'flex-col justify-between pb-24 pt-24 sm:pt-28',
  // A poster beside the text, both on the bottom edge.
  row: 'flex-row items-end justify-end gap-8 pb-26 pt-24 lg:gap-12',
}

interface Props {
  ref?: Ref<HTMLElement>
  // CSS height of the whole frame, bars included; longer text makes it taller.
  height: string
  image?: string | null
  // A tiny version of it, shown blurred until it loads.
  preview?: string | null
  // Changing it fades the new image in.
  imageKey?: Key
  // The image has loaded, or failed to.
  onImageSettled?: () => void
  // A layer drawn over the image, such as a playing trailer.
  media?: ReactNode
  layout?: keyof typeof LAYOUTS
  children: ReactNode
}

// The cinemascope frame shared by the home, movie and watchlist pages: a
// picture with letterbox bars above and below that close in when it appears,
// black on a dark page and beige on a light one. A bar is exactly as high as
// the header, which sits in the top one.
//
// The picture is shaded in both themes, so its text stays white.
export function LetterboxHero({
  ref,
  height,
  image,
  preview,
  imageKey,
  onImageSettled,
  media,
  layout = 'bottom',
  children,
}: Props) {
  return (
    <section
      ref={ref}
      className="relative flex flex-col overflow-hidden bg-black text-white"
      style={{ minHeight: height }}
    >
      {preview && (
        <img
          key={`preview-${imageKey}`}
          src={preview}
          alt=""
          fetchPriority="high"
          className="absolute -inset-4 size-[calc(100%+2rem)] max-w-none object-cover object-top blur-md"
        />
      )}

      {image && (
        <img
          key={imageKey}
          src={image}
          alt=""
          // The largest thing on the page: ahead of the pictures below it.
          fetchPriority="high"
          onLoad={onImageSettled}
          onError={onImageSettled}
          // One pixel past every edge: at fractional widths (Windows display
          // scaling) a scaled image can show a light seam along its edge.
          className="absolute -inset-px size-[calc(100%+2px)] max-w-none animate-pop object-cover object-top"
        />
      )}

      {media}

      <div className="absolute inset-0 bg-linear-to-r from-black/90 via-black/50 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-linear-to-t from-black/75 to-transparent" />

      <Container
        className={cn('relative flex flex-1', LAYOUTS[layout])}
      >
        {children}
      </Container>

      {/* Over the content, whose soft shades would smudge a light bar. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 origin-top animate-letterbox bg-letterbox"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 origin-bottom animate-letterbox bg-letterbox"
      />
    </section>
  )
}

// Text on the picture, with a soft shade behind it that follows its shape.
// Any still can be bright right where the text falls; this keeps small text
// at 4.5:1 there (WCAG AA) and leaves the rest of the picture clear.
export function HeroText({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate w-fit max-w-full">
      <div
        aria-hidden="true"
        className="absolute -inset-x-10 -inset-y-6 -z-10 rounded-[3rem] bg-black/65 blur-2xl"
      />
      {children}
    </div>
  )
}
