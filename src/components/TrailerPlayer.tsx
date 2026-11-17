import { useState } from 'react'
import { BACKDROP_URL } from '../api/tmdb'
import { PlayIcon } from './ui/icons'

interface Props {
  videoKey: string
  name: string
  // A still from the film, shown until the trailer is asked for.
  backdropPath: string | null
}

// Shows a still with a play button and loads YouTube only when it is
// pressed: the page stays light, and nothing plays until the viewer asks.
export function TrailerPlayer({ videoKey, name, backdropPath }: Props) {
  const [isLoaded, setIsLoaded] = useState(false)

  return (
    <div className="relative aspect-video overflow-hidden rounded-xl bg-black ring-1 ring-line">
      {isLoaded ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1&rel=0`}
          title={name}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setIsLoaded(true)}
          aria-label={`Play ${name}`}
          className="group/play absolute inset-0 flex cursor-pointer items-center justify-center text-white"
        >
          {backdropPath && (
            <img
              src={BACKDROP_URL + backdropPath}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-700 group-hover/play:scale-105 group-hover/play:opacity-90"
            />
          )}
          <span className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

          <span className="relative flex size-20 items-center justify-center rounded-full bg-white/10 text-3xl text-amber-400 ring-1 ring-white/25 backdrop-blur-md transition duration-300 group-hover/play:scale-110 group-hover/play:bg-white/20">
            <PlayIcon className="translate-x-0.5" />
          </span>

          <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 p-5 text-left font-mono text-xs uppercase tracking-[0.18em]">
            <span className="truncate text-white/80">{name}</span>
            <span className="shrink-0 text-amber-400">Play ▸</span>
          </span>
        </button>
      )}
    </div>
  )
}
