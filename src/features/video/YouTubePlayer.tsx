import { useEffect, useRef } from 'react'
import { loadYouTubeApi, PLAYER_STATE } from '@/features/video/youtube'
import type { YouTubePlayerInstance } from '@/features/video/youtube'

// YouTube shows a large pause icon over the video for about 3.5 seconds each
// time playback starts or resumes (measured), plus its title at the start.
// A page cannot remove them, so the video is reported as "playing" only once
// they are gone, and as "paused" the instant it stops; the owner hides it.
const SETTLE_MS = 3800
const RESUME_MS = 250
// The least a video must run after `start` to be worth showing at all.
const MIN_PLAY_SECONDS = 15
// How often a playing video reports its position.
const TIME_TICK_MS = 250

interface Props {
  videoId: string
  muted?: boolean
  // Seconds to skip at the beginning (studio logos, rating cards).
  start?: number
  // Start over from `start` when the video ends, instead of reporting it.
  loop?: boolean
  // Hold the video where it is (for example while it is scrolled out of
  // view); it carries on from the same moment when this turns false.
  paused?: boolean
  // The video is running and free of YouTube's overlays: safe to show.
  onPlaying?: () => void
  // The picture is moving, but YouTube's overlays are still on it. For
  // owners that would rather show the video now and cover the overlays.
  onStart?: () => void
  // The video stopped for a moment and should be hidden until onPlaying.
  onPaused?: () => void
  onEnded?: () => void
  onError?: () => void
  // Called a few times a second while the video plays: the current
  // position and the full length, both in seconds.
  onTime?: (seconds: number, duration: number) => void
  className?: string
}

// A chromeless, autoplaying YouTube video used as decoration: it ignores
// the mouse, never stays paused, and reports when it is fit to be seen.
export function YouTubePlayer({
  videoId,
  muted = true,
  start = 0,
  loop = false,
  paused = false,
  onPlaying,
  onStart,
  onPaused,
  onEnded,
  onError,
  onTime,
  className = '',
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YouTubePlayerInstance>(null)
  const latest = useRef({
    muted,
    paused,
    onPlaying,
    onStart,
    onPaused,
    onEnded,
    onError,
    onTime,
  })

  useEffect(() => {
    latest.current = {
      muted,
      paused,
      onPlaying,
      onStart,
      onPaused,
      onEnded,
      onError,
      onTime,
    }
  })

  useEffect(() => {
    const host = hostRef.current

    if (!host) {
      return
    }

    let cancelled = false
    let player: YouTubePlayerInstance | null = null
    let settleTimer: ReturnType<typeof setTimeout> | undefined
    let resumeTimer: ReturnType<typeof setTimeout> | undefined
    let timeTicker: ReturnType<typeof setInterval> | undefined

    const stopTicking = () => {
      clearInterval(timeTicker)
      timeTicker = undefined
    }
    // YouTube replaces the element it is given with an iframe, so hand it
    // a node React does not manage.
    const mount = document.createElement('div')

    host.append(mount)

    const resume = () => {
      // A hidden tab may refuse to play; try again when it is shown. Only
      // a ready player has its methods: before onReady the object exists
      // but playVideo does not.
      // A video paused on purpose stays paused.
      if (!document.hidden && !latest.current.paused) {
        playerRef.current?.playVideo()
      }
    }

    document.addEventListener('visibilitychange', resume)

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

              if (!latest.current.paused) {
                event.target.playVideo()
              }
            },
            onStateChange: event => {
              if (event.data === PLAYER_STATE.playing) {
                // Loaded with autoplay while it is meant to be on hold.
                if (latest.current.paused) {
                  event.target.pauseVideo()

                  return
                }

                const duration = event.target.getDuration()

                // A clip this short would end before it could be shown.
                if (duration > 0 && duration < start + MIN_PLAY_SECONDS) {
                  latest.current.onError?.()

                  return
                }

                latest.current.onStart?.()

                if (!timeTicker) {
                  timeTicker = setInterval(() => {
                    const target = playerRef.current

                    if (target) {
                      latest.current.onTime?.(
                        target.getCurrentTime(),
                        target.getDuration(),
                      )
                    }
                  }, TIME_TICK_MS)
                }

                clearTimeout(settleTimer)
                settleTimer = setTimeout(
                  () => latest.current.onPlaying?.(),
                  SETTLE_MS,
                )
              }

              if (event.data === PLAYER_STATE.paused) {
                stopTicking()
                clearTimeout(settleTimer)
                latest.current.onPaused?.()

                // Nothing here is meant to be paused: the browser or
                // YouTube did it, so start again.
                clearTimeout(resumeTimer)
                resumeTimer = setTimeout(resume, RESUME_MS)
              }

              if (event.data === PLAYER_STATE.ended) {
                stopTicking()

                if (loop) {
                  // Hidden while it rewinds: both the end screen and the
                  // restart bring YouTube's overlays back.
                  clearTimeout(settleTimer)
                  latest.current.onPaused?.()
                  event.target.seekTo(start, true)
                  event.target.playVideo()
                } else {
                  latest.current.onEnded?.()
                }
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
      clearTimeout(settleTimer)
      clearTimeout(resumeTimer)
      stopTicking()
      document.removeEventListener('visibilitychange', resume)

      try {
        player?.destroy()
      } catch {
        // destroy() can throw if the iframe has not finished loading.
      }

      host.replaceChildren()
    }
  }, [videoId, start, loop])

  useEffect(() => {
    if (paused) {
      playerRef.current?.pauseVideo()
    } else {
      playerRef.current?.playVideo()
    }
  }, [paused])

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
