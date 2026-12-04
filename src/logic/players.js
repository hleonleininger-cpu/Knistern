/** Spielerwechsel: Index 0 oder 1. */
export function nextTurn(turn) {
  return turn === 0 ? 1 : 0
}

export function otherIndex(turn) {
  return nextTurn(turn)
}

export function cleanName(name, fallback) {
  const n = String(name ?? '').trim().replace(/\s+/g, ' ').slice(0, 20)
  return n || fallback
}

/** Ersetzt {x} durch den Namen der anderen Person. */
export function fillName(text, otherName) {
  return String(text).replaceAll('{x}', otherName)
}

export function currentNames(players, turn) {
  return { me: players[turn], other: players[otherIndex(turn)] }
}
