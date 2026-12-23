// The duel: films come out in pairs, the chosen one stays and meets the next.
// It is worked out from the choices alone, one character each: '0' for the film
// on the left, '1' for the one on the right. So the address holds the whole
// game, and the browser's Back button takes a choice back.

export interface Duel<T> {
  // From 1.
  round: number
  rounds: number
  pair: [T, T]
}

export interface DuelResult<T> {
  winner: T
  // Duels won.
  wins: number
}

export function readMoves(value: string | null) {
  return value !== null && /^[01]*$/.test(value) ? value : null
}

// The main role comes out last, as the final rival.
export function playDuel<T>(films: T[], moves: string): Duel<T> | DuelResult<T> | null {
  const [first, ...rivals] = [...films].reverse()

  if (first === undefined || rivals.length === 0) {
    return null
  }

  let champion: T = first
  let wins = 0

  for (const [index, rival] of rivals.entries()) {
    const move = moves[index]

    if (move === undefined) {
      return { round: index + 1, rounds: rivals.length, pair: [champion, rival] }
    }

    if (move === '1') {
      champion = rival
      wins = 0
    }

    wins += 1
  }

  return { winner: champion, wins }
}
