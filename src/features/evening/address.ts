import type { Member } from './castBill'
import { readMoves } from './duel'
import { ROLES } from './roles'
import { COMPANIES, DEFAULT_SCENARIO, ENDINGS, PLACES, RISKS, TIME } from './scenario'
import type { Scenario } from './scenario'

// The evening in the address of the page:
// /pick?who=two&after=love&risk=sure&time=120&films=lead-10681_dark-2493&duel=01
// So a reload, a shared link and coming back from a film show the same thing.

export interface Evening {
  scenario: Scenario
  // Empty until the bill is made.
  members: Member[]
  // Films are being found for the script: `films` is there, but empty.
  isCasting: boolean
  // The choices made in the duel; null when it has not begun.
  moves: string | null
}

function readOne<T extends string>(options: readonly T[], value: string | null, fallback: T) {
  return options.find(option => option === value) ?? fallback
}

function readTime(value: string | null) {
  const time = Math.round(Number(value))

  return time >= TIME.min && time <= TIME.max ? time : DEFAULT_SCENARIO.time
}

function readMembers(value: string | null): Member[] {
  const ids = new Map(
    (value ?? '').split('_').map(item => {
      const [role = '', id = ''] = item.split('-')

      return [role, /^\d+$/.test(id) ? Number(id) : null]
    }),
  )

  return ROLES.flatMap(role => {
    const id = ids.get(role)

    return id ? [{ role, id }] : []
  })
}

// The address is user input: keep only values that exist.
export function readEvening(params: URLSearchParams): Evening {
  const members = readMembers(params.get('films'))

  return {
    scenario: {
      who: readOne(COMPANIES, params.get('who'), DEFAULT_SCENARIO.who),
      after: readOne(ENDINGS, params.get('after'), DEFAULT_SCENARIO.after),
      risk: readOne(RISKS, params.get('risk'), DEFAULT_SCENARIO.risk),
      time: readTime(params.get('time')),
      where: readOne(PLACES, params.get('where'), DEFAULT_SCENARIO.where),
    },
    members,
    isCasting: params.get('films') === '',
    moves: members.length > 1 ? readMoves(params.get('duel')) : null,
  }
}

export function toParams({ scenario, members, isCasting, moves }: Evening) {
  return {
    who: scenario.who,
    after: scenario.after,
    risk: scenario.risk,
    time: String(scenario.time),
    // Which services, is not said: a link opens with those of whoever follows it.
    ...(scenario.where === 'mine' && { where: scenario.where }),
    ...((members.length > 0 || isCasting) && {
      films: members.map(({ role, id }) => `${role}-${id}`).join('_'),
    }),
    ...(moves !== null && { duel: moves }),
  }
}

// Which screen the address stands for.
export function getStep({ members, isCasting, moves }: Evening) {
  if (members.length === 0) {
    return isCasting ? 'casting' : 'scenario'
  }

  if (moves === null) {
    return 'bill'
  }

  return moves.length < members.length - 1 ? 'duel' : 'winner'
}
