import { useState } from 'react'
import { useMovieVideo } from '@/features/video/useMovieVideo'
import { YouTubePlayer } from '@/features/video/YouTubePlayer'

interface Props {
  movieId: number
}

// A silent, endlessly looping clip that fills its parent (a hovered card).
// It is shown the moment it starts moving. For the first few seconds YouTube
// keeps a pause icon in the middle of its player, so a badge of our own sits
// on that spot until the icon is gone.
export function MovieCardVideo({ movieId }: Props) {
  const { videoKey, skipVideo } = useMovieVideo(movieId, 'trailer')
  const [playback, setPlayback] = useState<{ key: string; clean: boolean }>()

  if (!videoKey) {
    return null
  }

  const isStarted = playback?.key === videoKey
  const isClean = isStarted && playback.clean

  return (
    <>
      <div
        // Appears gently, but disappears at once if playback stops.
        className={`absolute inset-0 overflow-hidden bg-black transition-opacity ${
          isStarted ? 'opacity-100 duration-300' : 'opacity-0 duration-75'
        }`}
      >
        {/*
          YouTube draws its title and logo at a fixed pixel size near the
          edges of the player. So the player is given 2.5× the card's width to
          lay itself out in and is shown at 0.54 of that: those labels become a
          thin band at the very edge, and the remaining 1.35× (2.5 × 0.54)
          crops it off together with the black bars many trailers carry.

          Shrunk with zoom, not scale: scale shrinks finished layers on the
          graphics card, and while YouTube's controls were up it left a dark
          line across the middle where two of them met.
        */}
        <YouTubePlayer
          key={videoKey}
          videoId={videoKey}
          start={10}
          loop
          onStart={() => setPlayback({ key: videoKey, clean: false })}
          onPlaying={() => setPlayback({ key: videoKey, clean: true })}
          onPaused={() => setPlayback(undefined)}
          onError={skipVideo}
          className="absolute left-1/2 top-1/2 aspect-video w-[135%] -translate-x-1/2 -translate-y-1/2 [zoom:0.54]"
        />
      </div>

      {isStarted && (
        // Frosted glass like the other buttons on images. The strong blur is
        // what still hides YouTube's icon underneath.
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/40 ring-1 ring-white/20 backdrop-blur-xl transition duration-500 ${
            isClean ? 'scale-50 opacity-0' : ''
          }`}
        >
          <svg viewBox="0 0 56 56" className="h-full w-full text-gold">
            {/* The ring fills up over the time the badge is needed. */}
            <circle
              cx="28"
              cy="28"
              r="24.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray="100"
              transform="rotate(-90 28 28)"
              className="animate-ring"
            />
            <path d="M23.5 18.5v19l15-9.5z" fill="currentColor" />
          </svg>
        </div>
      )}
    </>
  )
}
