import * as v from 'valibot'
import type { WatchOptions, WatchProvider } from '@/entities/movie/model'

// A service the visitor has: TMDB's number, or the name of one that TMDB has
// no data for and that can only be searched (see searchLinks).
export type ServiceId = number | string

// TMDB lists up to 300 services for a country, most of them unknown to nearly
// everyone, in no useful order. These are the ones offered, best known first.
// (Prime Video and Paramount+ have different numbers in different countries.)
const KNOWN_SERVICES = [
  8, // Netflix
  337, // Disney Plus
  9, // Amazon Prime Video
  119,
  1899, // HBO Max
  350, // Apple TV
  15, // Hulu
  531, // Paramount Plus
  2303,
  386, // Peacock
  1773, // SkyShowtime
  11, // MUBI
  283, // Crunchyroll
  538, // Plex
]

export function pickKnown(providers: WatchProvider[]) {
  return KNOWN_SERVICES.flatMap(id => providers.find(provider => provider.id === id) ?? [])
}

export interface WatchStatus {
  // On the visitor's services, on others, or only to rent or buy.
  kind: 'mine' | 'other' | 'paid'
  providers: WatchProvider[]
}

// The best way to watch a film in one country. Null means there is no data,
// not that the film cannot be watched.
export function getWatchStatus(
  options: WatchOptions | undefined,
  mine: ServiceId[],
): WatchStatus | null {
  if (!options) {
    return null
  }

  const included = [...options.subscription, ...options.free]
  const ways: WatchStatus[] = [
    { kind: 'mine', providers: included.filter(({ id }) => mine.includes(id)) },
    { kind: 'other', providers: included },
    { kind: 'paid', providers: options.rentOrBuy },
  ]

  return ways.find(way => way.providers.length > 0) ?? null
}

const serviceId = v.union([v.number(), v.string()])

// Storage is outside the app's control, so each entry is checked.
export function parseServices(json: string | null): ServiceId[] {
  try {
    const saved: unknown = JSON.parse(json ?? '[]')

    return Array.isArray(saved) ? saved.filter(item => v.is(serviceId, item)) : []
  } catch {
    return []
  }
}
