// The evening as the visitor describes it. The names of the answers are in the
// dictionaries (evening.who, evening.after, evening.risk,
// evening.where).
export const COMPANIES = ['one', 'two', 'pals', 'kids'] as const
export const ENDINGS = [
  'laugh',
  'warm',
  'love',
  'cry',
  'puzzle',
  'rush',
  'inspire',
  'scare',
] as const
export const RISKS = ['sure', 'fresh', 'odd'] as const
// Films from anywhere, or from the visitor's services first.
export const PLACES = ['any', 'mine'] as const

// Minutes on the slider.
export const TIME = { min: 30, max: 180 }

// With less time than this the evening is about short films.
const FULL_LENGTH_FROM = 75

export type Company = (typeof COMPANIES)[number]
export type Ending = (typeof ENDINGS)[number]
export type Risk = (typeof RISKS)[number]
export type Place = (typeof PLACES)[number]

export interface Scenario {
  who: Company
  // What people should feel once the credits roll.
  after: Ending
  risk: Risk
  // Minutes to spare.
  time: number
  where: Place
}

export const DEFAULT_SCENARIO: Scenario = {
  who: 'two',
  after: 'love',
  risk: 'sure',
  time: 120,
  where: 'any',
}

export function isShortEvening(time: number) {
  return time < FULL_LENGTH_FROM
}

// How long a film may be. Shorts turn up only when there is no time for more,
// and a six-minute one is not an evening even then.
export function getLength(time: number) {
  return { min: isShortEvening(time) ? Math.round(time / 4) : 60, max: time }
}
