import { LEVEL_IDS } from './levels.js'

export const GAMES = ['karten', 'slots', 'wer', 'noch', 'wuerfel', 'dirty', 'chemie', 'poker', 'mission', 'mix', 'flirt', 'romantic', 'bold', 'runde', 'wir', 'wirspiel']
export const NEW_EVENING_GAP_MS = 6 * 60 * 60 * 1000

export function emptyStats() {
  return {
    cardsPlayed: 0,
    sips: 0,
    evenings: 0,
    lastPlayedAt: null,
    byLevel: Object.fromEntries(LEVEL_IDS.map((l) => [l, 0])),
    byGame: Object.fromEntries(GAMES.map((g) => [g, 0])),
  }
}

/** Zählt eine gespielte Karte/Runde. Ein neuer Abend beginnt nach 6 Stunden Pause. */
export function recordPlay(stats, game, level, now = Date.now()) {
  const s = { ...emptyStats(), ...stats }
  const newEvening = s.lastPlayedAt === null || now - s.lastPlayedAt > NEW_EVENING_GAP_MS
  return {
    ...s,
    cardsPlayed: s.cardsPlayed + 1,
    evenings: s.evenings + (newEvening ? 1 : 0),
    lastPlayedAt: now,
    byLevel: { ...s.byLevel, [level]: (s.byLevel[level] || 0) + 1 },
    byGame: { ...s.byGame, [game]: (s.byGame[game] || 0) + 1 },
  }
}

export function recordSip(stats, n = 1) {
  const s = { ...emptyStats(), ...stats }
  return { ...s, sips: s.sips + n }
}

export function favoriteLevel(stats) {
  let best = null
  let max = 0
  for (const id of LEVEL_IDS) {
    const n = stats?.byLevel?.[id] || 0
    if (n > max) {
      max = n
      best = id
    }
  }
  return best
}
