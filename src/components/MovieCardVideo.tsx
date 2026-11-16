import { useState } from 'react'
import { useMovieVideo } from '../hooks/useMovieVideo'
import { YouTubePlayer } from './YouTubePlayer'

const LOOP_SECONDS = 20

interface Props {
  movieId: number
}

// A silent, endlessly looping clip that fills its parent (a hovered card).
// It stays invisible until the video is really playing, so the still image
// is never replaced by a loading screen.
export function MovieCardVideo({ movieId }: Props) {
  const { videoKey, skipVideo } = useMovieVideo(movieId, 'clip')
  const [playingKey, setPlayingKey] = useState<string>()

  if (!videoKey) {
    return null
  }

  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-black transition-opacity duration-500 ${
        playingKey === videoKey ? 'opacity-100' : 'opacity-0'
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
        loopSeconds={LOOP_SECONDS}
        onPlaying={() => setPlayingKey(videoKey)}
        onError={skipVideo}
        className="absolute left-1/2 top-1/2 aspect-video w-[250%] -translate-x-1/2 -translate-y-1/2 scale-[0.54]"
      />
    </div>
  )
}
