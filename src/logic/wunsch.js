import data from '../data/wunsch.json'
import { LEVEL_IDS, isLevelLocked } from './levels.js'
import { isAllowed } from './tabu.js'
import { extremOk } from './deck.js'

// „Nur wir“: Beide bewerten getrennt Ideen mit Ja, Vielleicht oder Nein.
// Sichtbar werden am Ende nur Ideen, bei denen beide nicht Nein gesagt haben.
export const WISHES = data.map((w, i) => ({ id: `wunsch#${i}`, ...w }))
export const ANSWERS = ['ja', 'vielleicht', 'nein']

/** Eingebaute Ideen plus eigene Karten der Art „Nur wir (Idee)“. */
export function allWishes(custom = []) {
  const own = custom.filter((c) => c.type === 'wunsch').map((c) => ({ id: c.id, level: c.level, text: c.text, custom: true }))
  return [...WISHES, ...own]
}

/** Ideen bis zur gewählten Stufe, ohne gesperrte Stufen und Tabus. Reihenfolge: von zart nach heiß. */
export function wishItems(level, age, tabu, custom = []) {
  const max = LEVEL_IDS.indexOf(level)
  return allWishes(custom)
    .filter((w) => w.custom || w.level !== 'extrem' || extremOk(w.text))
    .filter((w) => LEVEL_IDS.indexOf(w.level) <= max && !isLevelLocked(w.level, age) && isAllowed(w.text, tabu))
    .sort((a, b) => LEVEL_IDS.indexOf(a.level) - LEVEL_IDS.indexOf(b.level))
}

export function newWish(items) {
  return { started: true, phase: 'rate', who: 0, i: 0, items: items.map((w) => w.id), answers: [{}, {}] }
}

/** Treffer: beide haben beantwortet und keiner hat Nein gesagt. */
export function computeMatches(answers, ids) {
  const out = []
  for (const id of ids) {
    const a = answers[0][id]
    const b = answers[1][id]
    if (!a || !b || a === 'nein' || b === 'nein') continue
    out.push({ id, both: a === 'ja' && b === 'ja' })
  }
  return out
}

/** Antwort speichern und weiter. Nach der zweiten Person bleiben nur die Treffer, die Einzelantworten werden verworfen. */
export function setAnswer(g, value) {
  const id = g.items[g.i]
  const answers = g.answers.map((a, k) => (k === g.who ? { ...a, [id]: value } : a))
  if (g.i + 1 < g.items.length) return { ...g, answers, i: g.i + 1 }
  if (g.who === 0) return { ...g, answers, phase: 'handover', who: 1, i: 0 }
  return { started: true, phase: 'result', total: g.items.length, matches: computeMatches(answers, g.items) }
}

export function backOne(g) {
  return g.phase === 'rate' && g.i > 0 ? { ...g, i: g.i - 1 } : g
}

export function wishById(id, list = WISHES) {
  return list.find((w) => w.id === id)
}

/** Karten für das Spiel mit den Treffern. */
export function matchPool(matches, tabu, list = WISHES) {
  return (matches || [])
    .map((m) => ({ m, w: wishById(m.id, list) }))
    .filter(({ w }) => w && isAllowed(w.text, tabu))
    .map(({ m, w }) => ({ id: w.id, text: w.text, type: 'wunsch', level: w.level, badge: m.both ? 'Beide Ja' : 'Vielleicht dabei' }))
}
