// Minimal typings and loader for the YouTube IFrame Player API.
// Docs: https://developers.google.com/youtube/iframe_api_reference

export interface YouTubePlayerInstance {
  mute(): void
  unMute(): void
  playVideo(): void
  pauseVideo(): void
  seekTo(seconds: number, allowSeekAhead: boolean): void
  // Seconds; 0 until the video's metadata has loaded.
  getDuration(): number
  getCurrentTime(): number
  destroy(): void
}

interface PlayerEvent {
  target: YouTubePlayerInstance
  data: number
}

interface PlayerOptions {
  videoId: string
  host?: string
  width?: string
  height?: string
  playerVars?: Record<string, string | number>
  events?: {
    onReady?: (event: PlayerEvent) => void
    onStateChange?: (event: PlayerEvent) => void
    onError?: (event: PlayerEvent) => void
  }
}

interface YouTubeApi {
  Player: new (element: HTMLElement, options: PlayerOptions) => YouTubePlayerInstance
}

declare global {
  interface Window {
    YT?: YouTubeApi
    onYouTubeIframeAPIReady?: () => void
  }
}

export const PLAYER_STATE = { ended: 0, playing: 1, paused: 2 }

let apiPromise: Promise<YouTubeApi> | null = null

// The script is requested once, on the first video that needs it.
export function loadYouTubeApi() {
  if (!apiPromise) {
    apiPromise = new Promise<YouTubeApi>((resolve, reject) => {
      if (window.YT?.Player) {
        resolve(window.YT)

        return
      }

      const script = document.createElement('script')

      window.onYouTubeIframeAPIReady = () => {
        if (window.YT) {
          resolve(window.YT)
        }
      }

      script.src = 'https://www.youtube.com/iframe_api'
      script.async = true
      script.onerror = () => {
        // Allow another attempt later, e.g. after the network comes back.
        apiPromise = null
        reject(new Error('YouTube API failed to load'))
      }

      document.head.append(script)
    })
  }

  return apiPromise
}
