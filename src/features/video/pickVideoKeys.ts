import type { Video } from '@/entities/movie/model'
import type { Language } from '@/shared/i18n'

const VIDEO_PRIORITY = {
  trailer: ['Trailer', 'Teaser', 'Clip'],
  clip: ['Clip', 'Teaser', 'Trailer'],
}

export type VideoPreference = keyof typeof VIDEO_PRIORITY

// YouTube ids of a movie's videos, best candidate first. Several are
// returned because some videos cannot be embedded on other sites. Among
// videos of one kind, those in the given language come first.
export function pickVideoKeys(
  videos: Video[],
  prefer: VideoPreference,
  language: Language,
) {
  const order = VIDEO_PRIORITY[prefer]

  return videos
    .filter(video => video.site === 'YouTube' && order.includes(video.type))
    .sort(
      (a, b) =>
        order.indexOf(a.type) - order.indexOf(b.type) ||
        Number(b.language === language) - Number(a.language === language) ||
        Number(b.official) - Number(a.official),
    )
    .map(video => video.key)
}
