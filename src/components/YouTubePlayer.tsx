import { useEffect, useRef } from 'react'
import { loadYouTubeApi, PLAYER_STATE } from '../lib/youtube'
import type { YouTubePlayerInstance } from '../lib/youtube'

interface Props {
  videoId: string
  muted?: boolean
  // Seconds to skip at the beginning (studio logos, rating cards).
  start?: number
  onPlaying?: () => void
  onEnded?: () => void
  onError?: () => void
  className?: string
}

// A chromeless, autoplaying YouTube video used as decoration: it ignores
// the mouse and reports when it really starts, ends or fails.
export function YouTubePlayer({
  videoId,
  muted = true,
  start = 0,
  onPlaying,
  onEnded,
  onError,
  className = '',
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YouTubePlayerInstance>(null)
  const latest = useRef({ muted, onPlaying, onEnded, onError })

  useEffect(() => {
    latest.current = { muted, onPlaying, onEnded, onError }
  })

  useEffect(() => {
    const host = hostRef.current

    if (!host) {
      return
    }

    let cancelled = false
    let player: YouTubePlayerInstance | null = null
    // YouTube replaces the element it is given with an iframe, so hand it
    // a node React does not manage.
    const mount = document.createElement('div')

    host.append(mount)

    loadYouTubeApi()
      .then(api => {
        if (cancelled) {
          return
        }

        player = new api.Player(mount, {
          videoId,
          host: 'https://www.youtube-nocookie.com',
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            playsinline: 1,
            rel: 0,
            start,
          },
          events: {
            onReady: event => {
              playerRef.current = event.target

              // Browsers only allow autoplay for muted video.
              if (latest.current.muted) {
                event.target.mute()
              } else {
                event.target.unMute()
              }

              event.target.playVideo()
            },
            onStateChange: event => {
              if (event.data === PLAYER_STATE.playing) {
                latest.current.onPlaying?.()
              }

              if (event.data === PLAYER_STATE.ended) {
                latest.current.onEnded?.()
              }
            },
            onError: () => latest.current.onError?.(),
          },
        })
      })
      .catch(() => latest.current.onError?.())

    return () => {
      cancelled = true
      playerRef.current = null

      try {
        player?.destroy()
      } catch {
        // destroy() can throw if the iframe has not finished loading.
      }

      host.replaceChildren()
    }
  }, [videoId, start])

  useEffect(() => {
    if (muted) {
      playerRef.current?.mute()
    } else {
      playerRef.current?.unMute()
    }
  }, [muted])

  return (
    <div
      ref={hostRef}
      className={`pointer-events-none [&_iframe]:h-full [&_iframe]:w-full ${className}`}
    />
  )
}
