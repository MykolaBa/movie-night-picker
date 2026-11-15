import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BACKDROP_URL, POSTER_URL } from '../api/tmdb'
import { useMovieVideo } from '../hooks/useMovieVideo'
import type { MovieSummary } from '../store/favorites'
import { FavoriteButton } from './FavoriteButton'
import { StarIcon } from './ui/icons'
import { YouTubePlayer } from './YouTubePlayer'

export type PreviewAlign = 'left' | 'center' | 'right'

// Tailwind's w-80; the card uses it to keep the preview on screen.
export const PREVIEW_WIDTH = 320

const ALIGN: Record<PreviewAlign, string> = {
  left: 'left-0 origin-top-left',
  center: 'left-1/2 -translate-x-1/2 origin-top',
  right: 'right-0 origin-top-right',
}

interface Props {
  movie: MovieSummary
  align: PreviewAlign
}

// The floating card shown while the mouse rests on a movie: a muted clip
// from the film plus a short description.
export function MoviePreview({ movie, align }: Props) {
  const { videoKey, skipVideo } = useMovieVideo(movie.id, 'clip')
  const [playingKey, setPlayingKey] = useState<string>()
  const isPlaying = videoKey !== undefined && playingKey === videoKey
  const image = movie.backdrop_path
    ? BACKDROP_URL + movie.backdrop_path
    : movie.poster_path && POSTER_URL + movie.poster_path
  const year = movie.release_date ? movie.release_date.slice(0, 4) : null

  return (
    <div
      className={`absolute -top-6 z-30 w-80 animate-pop overflow-hidden rounded-2xl bg-surface shadow-2xl ring-1 ring-line ${ALIGN[align]}`}
    >
      <Link to={`/movie/${movie.id}`} className="block">
        <div className="relative aspect-video overflow-hidden bg-black">
          {image && (
            <img src={image} alt="" className="h-full w-full object-cover" />
          )}

          {videoKey && (
            <YouTubePlayer
              key={videoKey}
              videoId={videoKey}
              start={10}
              onPlaying={() => setPlayingKey(videoKey)}
              onError={skipVideo}
              // Oversized to crop the black bars many trailers carry and to
              // push YouTube's own labels off the edge.
              className={`absolute inset-0 scale-[1.35] transition-opacity duration-500 ${
                isPlaying ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </div>

        <div className="p-4">
          <h3 className="font-display text-2xl leading-none tracking-wide">
            {movie.title}
          </h3>

          <p className="mt-2 flex items-center gap-2 text-sm text-muted">
            {movie.vote_average > 0 && (
              <span className="flex items-center gap-1 font-semibold text-ink">
                <StarIcon className="text-accent" />
                {movie.vote_average.toFixed(1)}
              </span>
            )}
            {year}
          </p>

          {movie.overview && (
            <p className="mt-2 line-clamp-3 text-sm text-ink/80">
              {movie.overview}
            </p>
          )}
        </div>
      </Link>

      <FavoriteButton movie={movie} className="absolute right-2 top-2" />
    </div>
  )
}
