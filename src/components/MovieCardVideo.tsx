import { useState } from 'react'
import { useMovieVideo } from '../hooks/useMovieVideo'
import { YouTubePlayer } from './YouTubePlayer'

const LOOP_SECONDS = 20

interface Props {
  movieId: number
}

// A silent, endlessly looping clip that fills its parent (the poster of a
// hovered card). It stays invisible until the video is really playing, so
// the poster is never replaced by a loading screen.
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
        The video is landscape and the poster is portrait: match the heights
        and let the sides overflow. That also puts YouTube's title and logo,
        which sit in the corners of the video, outside the visible area. The
        extra zoom removes the black bars many trailers carry.
      */}
      <YouTubePlayer
        key={videoKey}
        videoId={videoKey}
        start={10}
        loopSeconds={LOOP_SECONDS}
        onPlaying={() => setPlayingKey(videoKey)}
        onError={skipVideo}
        className="absolute left-1/2 top-1/2 aspect-video h-full -translate-x-1/2 -translate-y-1/2 scale-[1.35]"
      />
    </div>
  )
}
