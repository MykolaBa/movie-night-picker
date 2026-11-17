import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CARD_URL, POSTER_URL } from '../api/tmdb'
import { Button } from '../components/ui/Button'
import { buttonStyles } from '../components/ui/buttonStyles'
import { Container } from '../components/ui/Container'
import { EmptyState } from '../components/ui/EmptyState'
import { BookmarkIcon, StarIcon } from '../components/ui/icons'
import { useGlidingHighlight } from '../hooks/useGlidingHighlight'
import { toggleFavorite, useFavorites } from '../store/favorites'

function pad(value: number) {
  return String(value).padStart(2, '0')
}

// The watchlist reads like a screening programme: numbered rows, each with
// a cinemascope still, the title and its timecode-style details.
export function WatchlistPage() {
  const favorites = useFavorites()
  const listRef = useRef<HTMLOListElement>(null)
  const highlightRef = useRef<HTMLLIElement>(null)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  useGlidingHighlight(listRef, highlightRef, hoveredIndex, favorites)

  if (favorites.length === 0) {
    return (
      <EmptyState
        title="Your programme is empty"
        text="Save films with the bookmark and they will line up here for movie night."
      >
        <Link to="/" className={buttonStyles('primary')}>
          Browse movies
        </Link>
      </EmptyState>
    )
  }

  return (
    <Container className="max-w-5xl py-10">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
        Your programme — {pad(favorites.length)}{' '}
        {favorites.length === 1 ? 'film' : 'films'}
      </p>
      <h1 className="mb-8 mt-2 font-display text-5xl tracking-[0.03em] sm:text-6xl">
        Watchlist
      </h1>

      <ol
        ref={listRef}
        onPointerLeave={() => setHoveredIndex(null)}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setHoveredIndex(null)
          }
        }}
        className="relative border-t border-line"
      >
        <li
          ref={highlightRef}
          role="none"
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 rounded-xl bg-raised transition-[transform,height,opacity] duration-200 ease-out ${
            hoveredIndex === null ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {favorites.map((movie, index) => {
          const image = movie.backdrop_path
            ? CARD_URL + movie.backdrop_path
            : movie.poster_path && POSTER_URL + movie.poster_path

          return (
            <li
              key={movie.id}
              data-index={index}
              onPointerMove={() => setHoveredIndex(index)}
              className="relative flex items-center gap-4 border-b border-line p-3 sm:gap-6"
            >
              <span className="w-6 shrink-0 font-mono text-sm text-accent">
                {pad(index + 1)}
              </span>

              <Link
                to={`/movie/${movie.id}`}
                onFocus={() => setHoveredIndex(index)}
                className="flex min-w-0 flex-1 items-center gap-4 rounded-lg sm:gap-6"
              >
                <div className="aspect-[2.39/1] w-20 shrink-0 overflow-hidden rounded-lg bg-surface ring-1 ring-line sm:w-44">
                  {image && (
                    <img
                      src={image}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate font-display text-2xl leading-none tracking-[0.03em] sm:text-3xl">
                    {movie.title}
                  </p>
                  <p className="mt-2 flex items-center gap-2 font-mono text-xs text-muted">
                    {movie.release_date.slice(0, 4)}
                    {movie.vote_average > 0 && (
                      <>
                        <span aria-hidden="true">—</span>
                        <span className="flex items-center gap-1 text-ink">
                          <StarIcon className="text-accent" />
                          {movie.vote_average.toFixed(1)}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </Link>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => toggleFavorite(movie)}
                onFocus={() => setHoveredIndex(index)}
                aria-label={`Remove ${movie.title} from watchlist`}
                title="Remove from watchlist"
                className="text-accent! hover:text-ink!"
              >
                <BookmarkIcon filled />
              </Button>
            </li>
          )
        })}
      </ol>
    </Container>
  )
}
