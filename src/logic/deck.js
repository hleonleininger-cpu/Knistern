import { isAllowed } from './tabu.js'

// Alle Kartendateien werden zur Bauzeit gebündelt. Dateiname = "<typ>-<stufe>.json".
const files = import.meta.glob('../data/cards/*.json', { eager: true, import: 'default' })

export const CARD_TYPES = {
  wahrheit: { label: 'Wahrheit' },
  pflicht: { label: 'Pflicht' },
  wer: { label: 'Wer würde eher' },
  noch: { label: 'Ich habe noch nie' },
}

/** Eingebaute Karten: { 'wahrheit-flirty': ['…'], … } */
export const BUILTIN = Object.fromEntries(
  Object.entries(files).map(([path, list]) => [path.split('/').pop().replace('.json', ''), list]),
)

export function builtinCount() {
  return Object.values(BUILTIN).reduce((n, l) => n + l.length, 0)
}

export function poolKey(type, level) {
  return `${type}-${level}`
}

/**
 * Baut den Kartenstapel für Typ + Stufe: eingebaute plus eigene Karten,
 * ohne alles, was die Tabu-Liste trifft. Karten-IDs bleiben stabil.
 */
export function buildPool(type, level, customCards = [], tabu = null, builtin = BUILTIN) {
  const key = poolKey(type, level)
  const base = (builtin[key] || []).map((text, i) => ({ id: `${key}#${i}`, text, custom: false }))
  const own = customCards
    .filter((c) => c.type === type && c.level === level)
    .map((c) => ({ id: c.id, text: c.text, custom: true }))
  return [...base, ...own].filter((c) => isAllowed(c.text, tabu))
}

/**
 * Zieht eine Karte ohne Wiederholung. `used` ist die Liste bereits gezogener IDs
 * dieses Stapels in der laufenden Runde. Sind alle durch, wird neu gemischt
 * (reshuffled = true); die zuletzt gezogene Karte kommt dann nicht sofort wieder.
 */
export function drawCard(pool, used = [], rng = Math.random) {
  if (pool.length === 0) return { card: null, used, reshuffled: false }
  const usedSet = new Set(used)
  let candidates = pool.filter((c) => !usedSet.has(c.id))
  let reshuffled = false
  let nextUsed = used
  if (candidates.length === 0) {
    reshuffled = true
    const last = used[used.length - 1]
    candidates = pool.length > 1 ? pool.filter((c) => c.id !== last) : pool
    nextUsed = []
  }
  const card = candidates[Math.floor(rng() * candidates.length)]
  return { card, used: [...nextUsed, card.id], reshuffled }
}

export function remaining(pool, used = []) {
  const usedSet = new Set(used)
  return pool.filter((c) => !usedSet.has(c.id)).length
}
