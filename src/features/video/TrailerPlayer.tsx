import { useState } from 'react'
import { useText } from '@/shared/i18n'

interface Props {
  videoKey: string
  name: string
}

// Looks like a YouTube embed (the video's own thumbnail, its title along
// the top, the familiar play button) but loads YouTube only when pressed:
// the page stays light and nothing plays until the viewer asks. The same
// approach as Google's lite-youtube-embed.
export function TrailerPlayer({ videoKey, name }: Props) {
  const text = useText()
  const [isLoaded, setIsLoaded] = useState(false)
  const [thumbnail, setThumbnail] = useState<'maxresdefault' | 'hqdefault'>(
    'maxresdefault',
  )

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
          className="group/play absolute inset-0 flex cursor-pointer items-center justify-center text-white"
        >
          <img
            // The sharp 1280px thumbnail when the video has one; otherwise
            // YouTube answers with a 120px grey placeholder (or an error),
            // and hqdefault, which every video has, takes over.
            src={`https://i.ytimg.com/vi/${videoKey}/${thumbnail}.jpg`}
            alt=""
            loading="lazy"
            onLoad={event => {
              if (event.currentTarget.naturalWidth <= 120) {
                setThumbnail('hqdefault')
              }
            }}
            onError={() => setThumbnail('hqdefault')}
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* YouTube's title bar along the top. */}
          <span className="absolute inset-x-0 top-0 bg-linear-to-b from-black/75 to-transparent px-5 pb-10 pt-4 text-left">
            <span className="line-clamp-1 text-lg font-medium drop-shadow">
              {name}
            </span>
          </span>

          {/* The play button: dark until hovered, then YouTube red. */}
          <svg
            viewBox="0 0 68 48"
            aria-hidden="true"
            className="relative h-12 w-[68px] transition-transform duration-200 group-hover/play:scale-105"
          >
            <path
              d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79.13 34 0 34 0S12.21.13 6.9 1.55c-2.93.78-4.63 3.26-5.42 6.19C.06 13.05 0 24 0 24s.06 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 47.87 34 48 34 48s21.79-.13 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C67.94 34.95 68 24 68 24s-.06-10.95-1.48-16.26z"
              className="fill-[#212121]/80 transition-colors group-hover/play:fill-[#f00]"
            />
            <path d="M45 24 27 14v20" fill="#fff" />
          </svg>

          <span className="absolute bottom-4 left-4 rounded-md bg-black/70 px-3 py-1.5 text-sm font-medium">
            {text.movie.watchOnYouTube}
          </span>
        </button>
      )}
    </div>
  )
}
