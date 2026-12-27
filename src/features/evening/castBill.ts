import type { QueryClient } from '@tanstack/react-query'
import type { MovieDetails, Services } from '@/entities/movie/model'
import { movieQueries } from '@/entities/movie/queries'
import { NotFoundError } from '@/shared/api/tmdb'
import { getSearches, suitsCompany } from './criteria'
import { ROLES } from './roles'
import type { Role } from './roles'
import { getLength, TIME } from './scenario'
import type { Scenario } from './scenario'

// A film in its role; together they make the bill.
export interface Member {
  role: Role
  id: number
}

// Longer evenings to try when nothing fits the one asked for.
const LONGER = [45, 60, 90, 120, 150, TIME.max]

function shuffle<T>(items: T[]) {
  return items
    .map(item => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item)
}

// TMDB's own length filter lets through films up to hours longer, so each
// film is checked again. One of unknown length does not fit.
export function fits({ runtime, backdropPath }: MovieDetails, time: number) {
  const { min, max } = getLength(time)

  return Boolean(backdropPath) && runtime !== null && runtime >= min && runtime <= max
}

// A random film for the role, or null when there is none. The film is added to
// `taken`, so roles filled at the same time never get the same one.
export async function castRole(
  queryClient: QueryClient,
  role: Role,
  scenario: Scenario,
  taken: Set<number>,
  services?: Services,
): Promise<Member | null> {
  const searches = getSearches(role, scenario, new Date().getFullYear(), services)

  for (const criteria of searches) {
    const found = await queryClient.ensureQueryData(movieQueries.suggestions(criteria))
    const shuffled = shuffle(found)
    const isSuitable = ({ genreIds }: (typeof found)[number]) =>
      suitsCompany(genreIds, scenario.who)
    const candidates =
      role === 'lead'
        ? [...shuffled.filter(isSuitable), ...shuffled.filter(film => !isSuitable(film))]
        : shuffled

    for (const { id } of candidates) {
      if (taken.has(id)) {
        continue
      }

      try {
        const movie = await queryClient.ensureQueryData(movieQueries.detail(id))

        // Another role may have taken it while it loaded.
        if (fits(movie, scenario.time) && !taken.has(id)) {
          taken.add(id)

          return { role, id }
        }
      } catch (error) {
        // Removed from TMDB since the list was made.
        if (!(error instanceof NotFoundError)) {
          throw error
        }
      }
    }
  }

  return null
}

// The whole bill. Without a main role there is no bill, only the time that
// would be enough for one (null when even the longest evening is not).
export async function castBill(
  queryClient: QueryClient,
  scenario: Scenario,
  {
    services,
    onCast,
  }: {
    // Where to look for films first.
    services?: Services
    // Told about each role as soon as it has its film.
    onCast?: (role: Role) => void
  } = {},
) {
  const taken = new Set<number>()
  const lead = await castRole(queryClient, 'lead', scenario, taken, services)

  if (!lead) {
    for (const time of LONGER.filter(value => value > scenario.time)) {
      if (await castRole(queryClient, 'lead', { ...scenario, time }, new Set())) {
        return { members: [], enoughTime: time }
      }
    }

    return { members: [], enoughTime: null }
  }

  onCast?.('lead')

  const others = await Promise.all(
    ROLES.filter(role => role !== 'lead').map(async role => {
      const member = await castRole(queryClient, role, scenario, taken, services)

      if (member) {
        onCast?.(role)
      }

      return member
    }),
  )

  return {
    members: [lead, ...others].filter(member => member !== null),
    enoughTime: null,
  }
}
