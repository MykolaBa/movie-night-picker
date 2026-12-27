import type { Services, SuggestionCriteria } from '@/entities/movie/model'
import { ROLES } from './roles'
import type { Role } from './roles'
import { getLength, isShortEvening } from './scenario'
import type { Company, Ending, Risk, Scenario } from './scenario'

// TMDB's genre numbers.
const ACTION = 28
const ADVENTURE = 12
const ANIMATION = 16
const COMEDY = 35
const CRIME = 80
const DOCUMENTARY = 99
const DRAMA = 18
const FAMILY = 10751
const FANTASY = 14
const HISTORY = 36
const HORROR = 27
const MUSIC = 10402
const MYSTERY = 9648
const ROMANCE = 10749
const SCIENCE_FICTION = 878
const THRILLER = 53
const WAR = 10752

// TMDB's keyword numbers, for the endings genres cannot describe.
const SAD = [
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
const TWISTED = [
  275311, // plot twist
  326438, // twist ending
  3874, // twist
  157171, // nonlinear timeline
  10854, // time loop
  1453, // amnesia
  11469, // memory loss
  174089, // unreliable narrator
  12570, // whodunit
  346773, // dream
  9228, // puzzle
]
const UPLIFTING = [
  191446, // inspiring
  281585, // inspirational
  240, // underdog
  6075, // sports
  2796, // self-discovery
]
const SPOOKY = [
  1299, // monster
  162846, // ghost
  3358, // haunted house
  3335, // halloween
  616, // witch
]

type Taste = Pick<SuggestionCriteria, 'genres' | 'matchAll' | 'without' | 'keywords'>

// Each ending as what TMDB can search by. The genres left out keep endings
// apart: a black comedy about a murder is not what "laugh till you cry" says.
const TASTES: Record<Ending, Taste> = {
  laugh: {
    genres: [COMEDY],
    without: [HORROR, THRILLER, DRAMA, WAR, CRIME, FAMILY, ANIMATION],
  },
  warm: {
    genres: [FAMILY, COMEDY, ROMANCE],
    without: [HORROR, THRILLER, CRIME, WAR, ACTION, DRAMA],
  },
  love: {
    genres: [ROMANCE],
    without: [HORROR, THRILLER, CRIME, WAR, ACTION],
  },
  cry: {
    genres: [DRAMA],
    without: [COMEDY, ACTION, THRILLER, HORROR, CRIME, SCIENCE_FICTION, DOCUMENTARY],
    keywords: SAD,
  },
  puzzle: {
    genres: [MYSTERY, SCIENCE_FICTION, THRILLER],
    without: [COMEDY, FAMILY, ANIMATION],
    keywords: TWISTED,
  },
  rush: {
    genres: [ACTION, THRILLER],
    without: [HORROR, COMEDY, ANIMATION, FAMILY, DRAMA],
  },
  inspire: {
    genres: [DRAMA],
    without: [THRILLER, HORROR, CRIME, WAR, ACTION, SCIENCE_FICTION],
    keywords: UPLIFTING,
  },
  scare: {
    genres: [HORROR],
    without: [COMEDY, FAMILY, ANIMATION],
  },
}

// There are far fewer short films, so they are asked for less.
const SHORT_TASTES: Partial<Record<Ending, Taste>> = {
  laugh: { genres: [COMEDY], without: [HORROR, THRILLER, WAR] },
  warm: { genres: [FAMILY], without: [HORROR, THRILLER, WAR, ACTION] },
  cry: { genres: [DRAMA], without: [COMEDY, ACTION, HORROR, DOCUMENTARY] },
  puzzle: { genres: [MYSTERY, SCIENCE_FICTION], without: [COMEDY, FAMILY, ACTION] },
  rush: { genres: [ACTION, THRILLER], without: [HORROR, DOCUMENTARY] },
}

// With children around every film is a family one.
const FAMILY_TASTES: Record<Ending, Taste> = {
  laugh: { genres: [FAMILY, COMEDY], matchAll: true, without: [HORROR, DRAMA] },
  warm: { genres: [FAMILY, ANIMATION], matchAll: true, without: [HORROR, ACTION] },
  love: { genres: [FAMILY, ROMANCE], matchAll: true, without: [HORROR] },
  cry: { genres: [FAMILY, DRAMA], matchAll: true, without: [HORROR, ACTION] },
  puzzle: { genres: [FAMILY, MYSTERY], matchAll: true, without: [HORROR] },
  rush: { genres: [FAMILY, ADVENTURE], matchAll: true, without: [HORROR, DRAMA] },
  inspire: { genres: [FAMILY], without: [HORROR], keywords: UPLIFTING },
  scare: { genres: [FAMILY], without: [], keywords: SPOOKY },
}

// Genres that suit the company. They only put films first, never rule any out.
const COMPANY_GENRES: Record<Company, number[]> = {
  one: [DRAMA, MYSTERY, SCIENCE_FICTION, HISTORY, DOCUMENTARY],
  two: [ROMANCE, MUSIC, FANTASY],
  pals: [ACTION, ADVENTURE, HORROR, CRIME],
  kids: [FAMILY],
}

export function suitsCompany(genreIds: number[], who: Company) {
  return genreIds.some(id => COMPANY_GENRES[who].includes(id))
}

function getTaste({ who, after, time }: Scenario): Taste {
  if (who === 'kids') {
    return FAMILY_TASTES[after]
  }

  return (isShortEvening(time) && SHORT_TASTES[after]) || TASTES[after]
}

type Demands = Omit<SuggestionCriteria, keyof Taste | 'forChildren' | 'length' | 'services'>

// A film older than this many years is a classic, one newer than FRESH fresh.
const CLASSIC_YEARS = 30
const FRESH_YEARS = 5

// What the main role takes, by how much risk people want.
function getLeadDemands(risk: Risk, year: number): Demands {
  const demands: Record<Risk, Demands> = {
    sure: { minRating: 7, votes: { min: 3000 } },
    fresh: {
      minRating: 6.5,
      votes: { min: 300 },
      released: { from: year - FRESH_YEARS },
    },
    odd: { minRating: 7, votes: { min: 800, max: 3000 } },
  }

  return demands[risk]
}

// What to search for to fill a role, best first: the next search is used only
// when the one before found nobody. No searches means the role is left out.
// With services, their films come first, and others only when none of those fit.
export function getSearches(
  role: Role,
  scenario: Scenario,
  year: number,
  services?: Services,
): SuggestionCriteria[] {
  const everywhere = getRoleSearches(role, scenario, year)

  return services
    ? [...everywhere.map(criteria => ({ ...criteria, services })), ...everywhere]
    : everywhere
}

function getRoleSearches(role: Role, scenario: Scenario, year: number): SuggestionCriteria[] {
  const { who, risk, time } = scenario
  const isShort = isShortEvening(time)
  const taste = getTaste(scenario)
  const length = getLength(time)
  // Short films are rated by far fewer people.
  const fewVotes = isShort ? 40 : 150

  const search = (demands: Demands, other: Partial<SuggestionCriteria> = {}) => ({
    ...taste,
    ...demands,
    length,
    // Short films rarely have an age rating.
    forChildren: who === 'kids' && !isShort,
    ...other,
  })
  const anyone = search({ minRating: 6.3, votes: { min: fewVotes } })

  switch (role) {
    case 'lead':
      return isShort ? [anyone] : [search(getLeadDemands(risk, year)), anyone]

    case 'dark':
      return [
        search({
          minRating: isShort ? 6.8 : 7,
          votes: { min: isShort ? 20 : 200, max: isShort ? 300 : 1500 },
          released: risk === 'fresh' ? { from: year - 2 * FRESH_YEARS } : undefined,
        }),
      ]

    case 'classic':
      // Those who want something newer are not shown the old.
      return risk === 'fresh'
        ? []
        : [
            search({
              minRating: 7,
              votes: { min: isShort ? fewVotes : 400 },
              released: { to: year - CLASSIC_YEARS },
            }),
          ]

    case 'short':
      return [
        search(
          { minRating: 6.5, votes: { min: isShort ? fewVotes : 400 } },
          { length: { min: length.min, max: isShort ? Math.round(time * 0.6) : Math.min(time, 92) } },
        ),
      ]

    case 'wild':
      // Off the script on purpose, but among the best there are.
      return [
        search(
          { minRating: isShort ? 7.3 : 7.8, votes: { min: isShort ? 150 : 3000 } },
          {
            genres: who === 'kids' ? [FAMILY] : [],
            matchAll: false,
            without: [
              ...taste.genres.filter(genre => genre !== FAMILY || who !== 'kids'),
              ...(who === 'kids' ? [HORROR] : []),
            ],
            keywords: undefined,
          },
        ),
      ]
  }
}

// The roles this script has.
export function getRoles(scenario: Scenario) {
  const year = new Date().getFullYear()

  return ROLES.filter(role => getSearches(role, scenario, year).length > 0)
}
