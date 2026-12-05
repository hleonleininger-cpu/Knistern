import { nextTurn } from './players.js'

// Gemeinsame Spiel-Engine für Dirty Mind, Chemistry Test, Poker Face und Mix.
// Ein Spiel ist ein Verlauf (history) mit Zeiger (index). Alles hier ist rein und testbar.

export function newGame(extra = {}) {
  return { started: true, history: [], index: -1, used: [], paused: false, ended: false, exhausted: false, stopped: false, ...extra }
}

export const currentEntry = (g) => (g && g.index >= 0 ? g.history[g.index] ?? null : null)

export function remainingIn(g, pool) {
  const used = new Set(g.used)
  return pool.filter((c) => !used.has(c.id)).length
}

/** Zieht die nächste, noch nie gespielte Karte. Ist der Stapel leer, endet das Spiel. */
export function drawNew(g, pool, { firstBy = 0, level, type, force = null } = {}, rng = Math.random) {
  // Wunsch-Kartenzahl erreicht: übersprungene Karten zählen nicht mit
  if (g.limit && g.history.filter((e) => !e.skipped).length >= g.limit) {
    return { ...g, ended: true, finished: true, stopped: false }
  }
  const used = new Set(g.used)
  const cand = pool.filter((c) => !used.has(c.id))
  // fälliger Favorit (siehe favorites.js) kommt als Nächstes, auch wenn er nicht im Stapel liegt
  const forced = force && !used.has(force.id) ? force : null
  if (cand.length === 0 && !forced) return { ...g, ended: true, exhausted: true, stopped: false }
  const c = forced ?? cand[Math.floor(rng() * cand.length)]
  const last = g.history[g.history.length - 1]
  const entry = {
    id: c.id,
    text: c.text,
    type: c.type ?? type,
    level: c.level ?? level,
    badge: c.badge ?? null,
    img: c.img ?? null,
    by: last ? nextTurn(last.by) : firstBy,
    skipped: false,
    counted: false,
    award: null,
    result: null,
  }
  return { ...g, history: [...g.history, entry], index: g.history.length, used: [...g.used, c.id], stopped: false }
}

/** Vor: erst durch bereits gesehene Karten, dann neue ziehen. */
export function goNext(g, pool, opts, rng) {
  if (g.index < g.history.length - 1) return { ...g, index: g.index + 1, stopped: false }
  return drawNew(g, pool, opts, rng)
}

export function goBack(g) {
  if (g.index <= 0) return g
  return { ...g, index: g.index - 1, stopped: false }
}

export function patchCurrent(g, patch) {
  if (g.index < 0) return g
  const history = g.history.map((e, i) => (i === g.index ? { ...e, ...patch } : e))
  return { ...g, history }
}

/** Überspringen: Karte als übersprungen markieren (zählt nicht), dann weiter. */
export function skip(g, pool, opts, rng) {
  return goNext(patchCurrent(g, { skipped: true, award: null, result: null }), pool, opts, rng)
}

export function jumpTo(g, i) {
  if (i < 0 || i >= g.history.length) return g
  return { ...g, index: i, stopped: false }
}

/** Stopp-Knopf: die aktuelle Karte ist sofort beendet und gilt als übersprungen. */
export function stopCurrent(g) {
  if (!g || !g.started || g.ended || !Array.isArray(g.history) || !(g.index >= 0)) return g
  return { ...patchCurrent(g, { skipped: true, award: null, result: null }), stopped: true }
}

/** Punkte je Spielart, abgeleitet aus dem Verlauf (so bleiben Zurück/Vor korrekt). */
export function scoresOf(mode, history) {
  const scores = [0, 0]
  let shared = 0
  for (const e of history) {
    if (e.skipped) continue
    if (mode === 'dirty') {
      if (e.award === 0 || e.award === 1) scores[e.award] += 1
      else if (e.award === 'both') { scores[0] += 1; scores[1] += 1 }
    } else if (mode === 'poker') {
      const answerer = nextTurn(e.by)
      if (e.result === 'ernst') scores[answerer] += 1
      else if (e.result === 'gelacht') scores[e.by] += 1
    } else if (mode === 'chemie') {
      if (e.result === 'match') shared += 1
    }
  }
  return { scores, shared }
}

// Die Nähe-Kategorien kennen bewusst keine Punkte: nichts wird erzwungen oder bestraft.
export const SCORING = { dirty: true, poker: true, chemie: true, mix: false, flirt: false, romantic: false, bold: false, runde: false }

export function summarize(g) {
  const played = g.history.filter((e) => !e.skipped).length
  return { total: g.history.length, played, skipped: g.history.length - played }
}
