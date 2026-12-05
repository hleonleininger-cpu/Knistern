import { isAllowed } from './tabu.js'
import { LEVEL_IDS, isLevelLocked } from './levels.js'

// Favoriten kommen garantiert: spätestens 30 Minuten nach dem Markieren
// (oder nach Beginn des Abends) soll jeder Favorit einmal drankommen.
// Weil eine Karte erst beim nächsten Zug erscheint, greift die Regel schon nach 20 Minuten.
export const FAV_LIMIT_MS = 30 * 60 * 1000
export const FAV_DUE_MS = 20 * 60 * 1000

/**
 * Der erste fällige Favorit oder null. Fällig = noch nicht gezeigt, Stufe erlaubt,
 * kein Tabu und seit max(Markierung, Abendbeginn) sind FAV_DUE_MS vergangen.
 */
export function dueFavorite(favorites, seen, { now, startedAt = 0, level, age, tabu }) {
  const max = LEVEL_IDS.indexOf(level)
  const done = new Set(seen || [])
  const due = (favorites || [])
    .filter((f) => !['stellung', 'vorspiel'].includes(f.type) && !done.has(f.id) && LEVEL_IDS.indexOf(f.level) <= max && !isLevelLocked(f.level, age) && isAllowed(f.text, tabu))
    .filter((f) => now - Math.max(f.since || 0, startedAt || 0) >= FAV_DUE_MS)
    .sort((a, b) => (a.since || 0) - (b.since || 0))
  const f = due[0]
  return f ? { id: f.id, text: f.text, type: f.type, level: f.level, badge: 'Favorit' } : null
}
