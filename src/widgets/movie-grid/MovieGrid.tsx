import type { MovieSummary } from '@/entities/movie/model'
import { MovieCard, MovieCardSkeleton } from '@/entities/movie/ui/MovieCard'
import { MovieCardVideo } from '@/features/video/MovieCardVideo'
import { FavoriteButton } from '@/features/watchlist/FavoriteButton'
import { WatchStatusLine } from '@/features/where-to-watch/WatchStatusLine'

interface Props {
  movies: MovieSummary[]
  // Number of placeholder cards to append while a page is loading.
  skeletons?: number
  dimmed?: boolean
  // Number the frames like reels.
  numbered?: boolean
  // Show the cards without their stills for now (see MovieCard).
  holdImages?: boolean
}

// The grid of movie cards, wired up with the watchlist button, the
// visitor's services and the clip that plays on hover.
export function MovieGrid({
  movies,
  skeletons = 0,
  dimmed = false,
  numbered = false,
  holdImages = false,
}: Props) {
  return (
    <div
      aria-busy={skeletons > 0}
      className={`grid grid-cols-1 gap-x-6 gap-y-10 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${
        dimmed ? 'opacity-50' : ''
      }`}
    >
      {movies.map((movie, index) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          holdImage={holdImages}
          index={numbered ? index : undefined}
          action={<FavoriteButton movie={movie} />}
          footer={<WatchStatusLine movie={movie} />}
          renderPreview={() => <MovieCardVideo movieId={movie.id} />}
        />
      ))}

      {Array.from({ length: skeletons }, (_, index) => (
        <MovieCardSkeleton key={`skeleton-${index}`} />
      ))}
    </div>
  )
}
