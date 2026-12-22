import type { SuggestionCriteria } from '@/entities/movie/model'

// TMDB's genre numbers.
const ACTION = 28
const ANIMATION = 16
const COMEDY = 35
const CRIME = 80
const DOCUMENTARY = 99
const DRAMA = 18
const FAMILY = 10751
const HORROR = 27
const MYSTERY = 9648
const ROMANCE = 10749
const SCIENCE_FICTION = 878
const THRILLER = 53
const WAR = 10752
const WESTERN = 37

// TMDB's keyword numbers, for the one mood genres cannot describe.
const SAD_KEYWORDS = [
  156924, // tearjerker
  346048, // tear jerker
  1647, // sadness
  276222, // sad
  9872, // grief
  697, // loss of loved one
  241737, // loss of child
  6564, // terminal illness
  10614, // tragedy
  10703, // tragic love
  165086, // star crossed lovers
  1739, // holocaust
]

// Their names are in the dictionaries (mood.moods, mood.times).
export const MOODS = ['laugh', 'thrill', 'cozy', 'think', 'cry', 'action'] as const
export const TIMES = ['any', '120', '90'] as const

export type Mood = (typeof MOODS)[number]
export type Time = (typeof TIMES)[number]

// Each mood as what TMDB can search by. The genres left out keep moods apart:
// a black comedy about a murder is not what "a laugh" promises.
const CRITERIA: Record<Mood, SuggestionCriteria> = {
  laugh: {
    genres: [COMEDY],
    without: [HORROR, THRILLER, DRAMA, WAR, CRIME, ACTION, FAMILY, ANIMATION],
  },
  thrill: {
    genres: [HORROR, THRILLER],
    without: [COMEDY, DRAMA, FAMILY, ANIMATION, ACTION, ROMANCE],
  },
  cozy: {
    genres: [FAMILY, ROMANCE],
    without: [HORROR, THRILLER, CRIME, WAR, ACTION, DRAMA],
  },
  think: {
    genres: [MYSTERY, SCIENCE_FICTION],
    without: [COMEDY, FAMILY, ANIMATION, HORROR, ACTION],
  },
  cry: {
    genres: [DRAMA],
    without: [COMEDY, ACTION, THRILLER, HORROR, CRIME, SCIENCE_FICTION, WESTERN, DOCUMENTARY],
    keywords: SAD_KEYWORDS,
  },
  action: {
    genres: [ACTION],
    without: [HORROR, DRAMA, ANIMATION, FAMILY],
  },
}

export function getMaxRuntime(time: Time) {
  return time === 'any' ? undefined : Number(time)
}

export function getCriteria(mood: Mood, time: Time): SuggestionCriteria {
  return { ...CRITERIA[mood], maxRuntime: getMaxRuntime(time) }
}

// TMDB's own length filter lets through films up to hours longer, so each film
// is checked again. One of unknown length does not fit a limit.
export function fitsTime(runtime: number | null, time: Time) {
  const limit = getMaxRuntime(time)

  return limit === undefined || (Boolean(runtime) && Number(runtime) <= limit)
}

export interface Choice {
  mood: Mood | null
  time: Time
  // The film suggested for it.
  film: string | null
}

// The address is user input: keep only values that exist.
export function readChoice(params: URLSearchParams): Choice {
  const film = params.get('film') ?? ''

  return {
    mood: MOODS.find(mood => mood === params.get('mood')) ?? null,
    time: TIMES.find(time => time === params.get('time')) ?? 'any',
    film: /^\d+$/.test(film) ? film : null,
  }
}

export function toParams({ mood, time, film }: Choice) {
  return {
    ...(mood && { mood }),
    ...(time !== 'any' && { time }),
    ...(film && { film }),
  }
}
