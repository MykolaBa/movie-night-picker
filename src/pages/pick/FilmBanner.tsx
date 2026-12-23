import type { ReactNode } from 'react'
import type { MovieDetails } from '@/entities/movie/model'
import { MovieMeta } from '@/entities/movie/ui/MovieMeta'
import { IMAGE_URL } from '@/shared/api/tmdb'
import { formatRuntime, formatYear } from '@/shared/lib/format'
import { HeroText, LetterboxHero } from '@/shared/ui/LetterboxHero'

interface Props {
  // Without a film: the same frame, empty, while it loads.
  film?: { movie: MovieDetails; label: string; argument: string }
  // For a screen with nothing else on it.
  tall?: boolean
  // The end of the game: the text comes in part by part as the bars close.
  isFinale?: boolean
  // Buttons under the text.
  children?: ReactNode
}

// The film that matters most on the screen, in the letterbox frame.
export function FilmBanner({ film, tall = false, isFinale = false, children }: Props) {
  const part = (delay: number) =>
    isFinale ? { className: 'animate-rise', style: { animationDelay: `${delay}ms` } } : {}
  const backdrop = film?.movie.backdropPath

  return (
    <div data-theme="dark" aria-busy={!film}>
      <LetterboxHero
        height={tall ? 'max(84svh, 34rem)' : 'max(68svh, 34rem)'}
        image={backdrop && IMAGE_URL.backdrop + backdrop}
        preview={backdrop && IMAGE_URL.preview + backdrop}
        imageKey={film?.movie.id}
      >
        {film && (
          <>
            <HeroText>
              <div {...part(200)}>
                <MovieMeta
                  variant="eyebrow"
                  onImage
                  label={film.label}
                  facts={[formatYear(film.movie.releaseDate), formatRuntime(film.movie.runtime)]}
                  rating={film.movie.rating}
                />
                <h1 className="type-hero mt-1 line-clamp-3 text-balance">{film.movie.title}</h1>
              </div>
              <div {...part(420)}>
                <p className="mt-3 max-w-xl text-pretty text-lg text-white/90">{film.argument}</p>
              </div>
            </HeroText>
            <div {...part(560)}>
              <div className="mt-7 flex flex-wrap items-center gap-3">{children}</div>
            </div>
          </>
        )}
      </LetterboxHero>
    </div>
  )
}
