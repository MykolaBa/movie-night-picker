import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { CARD_URL, getMovieStills, shouldRetry } from '../api/tmdb'

const MAX_STILLS = 6
const STILL_MS = 1600

interface Props {
  movieId: number
  // The image the card already shows; no point in repeating it first.
  currentPath: string | null
}

// A slideshow of stills from the film that fills its parent (a hovered
// card). It starts at once and needs nothing but images, so it also covers
// for the video while that loads, or when a film has no usable video.
export function MovieCardStills({ movieId, currentPath }: Props) {
  const [index, setIndex] = useState(0)

  const { data: stills = [] } = useQuery({
    queryKey: ['stills', movieId],
    queryFn: ({ signal }) => getMovieStills(movieId, signal),
    staleTime: Infinity,
    retry: shouldRetry,
    select: paths =>
      paths.filter(path => path !== currentPath).slice(0, MAX_STILLS),
  })

  useEffect(() => {
    if (stills.length < 2) {
      return
    }

    const timerId = setInterval(
      () => setIndex(current => (current + 1) % stills.length),
      STILL_MS,
    )

    return () => clearInterval(timerId)
  }, [stills.length])

  return stills.map((path, stillIndex) => (
    <img
      key={path}
      src={CARD_URL + path}
      alt=""
      // All stills are stacked and loaded up front; only the current one is
      // visible and drifting, so each change is a smooth cross-fade.
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
        stillIndex === index ? 'animate-drift opacity-100' : 'opacity-0'
      }`}
    />
  ))
}
