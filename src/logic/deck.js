import { isAllowed } from './tabu.js'
import { LEVEL_IDS, isLevelLocked } from './levels.js'

// Alle Kartendateien werden zur Bauzeit gebündelt. Dateiname = "<typ>-<stufe>.json".
const files = import.meta.glob('../data/cards/*.json', { eager: true, import: 'default' })

export const CARD_TYPES = {
  wahrheit: { label: 'Wahrheit' },
  pflicht: { label: 'Pflicht' },
  wer: { label: 'Wer würde eher' },
  noch: { label: 'Ich habe noch nie' },
  dirty: { label: 'Dirty Mind' },
  chemie: { label: 'Chemistry Test' },
  poker: { label: 'Poker Face' },
  mission: { label: 'Secret Mission' },
  flirt: { label: 'Flirty' },
  romantic: { label: 'Romantic' },
  bold: { label: 'Bold' },
  wunsch: { label: 'Nur wir (Idee)' },
  stellung: { label: 'Stellung (Stellungswürfel)' },
  vorspiel: { label: 'Vorspiel (Stellungswürfel)' },
}

/**
 * Auf „Extrem“ bleiben von den eingebauten Karten nur die über Küssen, Rummachen,
 * Anfassen und Ausziehen. Eigene Karten werden nie gefiltert.
 */
const EXTREM_RE = /küss|knutsch|rummach|anfass|berühr|streichel|ausz|zieh\w*[^.?!]* aus\b|strip|entkleid|nackt|massier|massage|über die haut|lippen/i
export function extremOk(text) {
  return EXTREM_RE.test(text)
}

/** Eingebaute Kartenarten, die im Mix-Spiel als Quelle wählbar sind (Missionen sind geheim und fehlen hier). */
export const MIX_TYPES = ['wahrheit', 'pflicht', 'dirty', 'chemie', 'poker', 'flirt', 'romantic', 'bold', 'wer', 'noch']

/** Die drei Nähe-Kategorien: Flirty, Romantic, Bold. */
export const NEAR_TYPES = ['flirt', 'romantic', 'bold']

/**
 * Stapel für die Nähe-Kategorien: alle Karten bis einschließlich der gewählten Stufe
 * (so sind es bei „Flirty“ schon 30 pro Kategorie), gesperrte Stufen bleiben draußen.
 * Jede Karte behält ihre eigene Stufe.
 */
export function buildStackPool(types, maxLevel, { custom = [], tabu = null, age = [true, true] } = {}, builtin = BUILTIN) {
  const maxIdx = LEVEL_IDS.indexOf(maxLevel)
  const out = []
  for (const type of types) {
    LEVEL_IDS.forEach((lvl, i) => {
      if (i > maxIdx || isLevelLocked(lvl, age)) return
      buildPool(type, lvl, custom, tabu, builtin).forEach((c) => out.push({ ...c, type, level: lvl }))
    })
  }
  return out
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
  const base = (builtin[key] || [])
    .map((text, i) => ({ id: `${key}#${i}`, text, custom: false }))
    .filter((c) => level !== 'extrem' || extremOk(c.text))
  const own = customCards
    .filter((c) => c.type === type && c.level === level)
    .map((c) => ({ id: c.id, text: c.text, custom: true, ...(c.img ? { img: c.img } : {}), ...(c.help ? { help: c.help } : {}) }))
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

/**
 * Stapel für das Mix-Spiel aus mehreren Quellen:
 *  - eingebaute Kartenart (z. B. 'dirty'): Karten der aktuellen Stufe
 *  - 'cat:<id>': eigene Karten dieser Kategorie bis zur aktuellen Stufe
 *  - 'fav': Favoriten, soweit ihre Stufe nicht gesperrt ist
 * Doppelte IDs werden einmal geführt, Tabus gelten überall.
 */
export function buildMixPool(sources, level, { custom = [], favorites = [], categories = [], tabu = null, age = [true, true] } = {}, builtin = BUILTIN) {
  const maxIdx = LEVEL_IDS.indexOf(level)
  const out = new Map()
  const add = (c, type, lvl, badge) => {
    if (!out.has(c.id) && isAllowed(c.text, tabu)) out.set(c.id, { id: c.id, text: c.text, type, level: lvl, badge, ...(c.img ? { img: c.img } : {}) })
  }
  for (const src of sources) {
    if (src === 'fav') {
      favorites.filter((f) => !['stellung', 'vorspiel'].includes(f.type) && !isLevelLocked(f.level, age)).forEach((f) => add(f, f.type, f.level, 'Favorit'))
    } else if (src.startsWith('cat:')) {
      const id = src.slice(4)
      const name = categories.find((c) => c.id === id)?.name ?? 'Eigene'
      custom
        .filter((c) => c.cat === id && !['stellung', 'vorspiel'].includes(c.type) && LEVEL_IDS.indexOf(c.level) <= maxIdx && !isLevelLocked(c.level, age))
        .forEach((c) => add(c, c.type, c.level, name))
    } else if (CARD_TYPES[src]) {
      buildPool(src, level, custom, tabu, builtin).forEach((c) => add(c, src, level, CARD_TYPES[src].label))
    }
  }
  return [...out.values()]
}
