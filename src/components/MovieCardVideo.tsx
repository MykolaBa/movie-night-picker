import { useState } from 'react'
import { useMovieVideo } from '../hooks/useMovieVideo'
import { YouTubePlayer } from './YouTubePlayer'

interface Props {
  movieId: number
}

// A silent, endlessly looping clip that fills its parent (a hovered card).
// It stays invisible until the video is playing and clear of YouTube's own
// overlays, which takes a few seconds; a thin bar shows that it is coming.
export function MovieCardVideo({ movieId }: Props) {
  const { videoKey, skipVideo } = useMovieVideo(movieId, 'clip')
  const [playingKey, setPlayingKey] = useState<string>()

  if (!videoKey) {
    return null
  }

  const isPlaying = playingKey === videoKey

  return (
    <>
      <div
        // Appears gently, but disappears at once if playback stops.
        className={`absolute inset-0 overflow-hidden bg-black transition-opacity ${
          isPlaying ? 'opacity-100 duration-500' : 'opacity-0 duration-75'
        }`}
      >
        {/*
          YouTube draws its title and logo at a fixed pixel size near the
          edges of the player. So the player is rendered 2.5× larger than the
          card and scaled back down: those labels become a thin band at the
          very edge, and the remaining 1.35× zoom (2.5 × 0.54) crops it off
          together with the black bars many trailers carry.
        */}
        <YouTubePlayer
          key={videoKey}
          videoId={videoKey}
          start={10}
          loop
          onPlaying={() => setPlayingKey(videoKey)}
          onPaused={() => setPlayingKey(undefined)}
          onError={skipVideo}
          className="absolute left-1/2 top-1/2 aspect-video w-[250%] -translate-x-1/2 -translate-y-1/2 scale-[0.54]"
        />
      </div>

      {!isPlaying && (
        <div className="absolute inset-x-0 top-0 h-1 origin-left animate-loading bg-amber-400" />
      )}
    </>
  )
}
