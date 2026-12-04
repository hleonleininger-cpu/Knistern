import data from '../data/slots.json'
import { isAllowed } from './tabu.js'
import { fillName } from './players.js'

export const REELS = ['aktion', 'stelle', 'dauer']
export const REEL_LABELS = { aktion: 'Aktion', stelle: 'Stelle', dauer: 'Dauer' }
export const JOKER_CHANCE = 0.1

function toItem([icon, label, text], i) {
  return { id: i, icon, label, text }
}

/** Die drei Walzen für eine Stufe, ohne Einträge, die auf die Tabu-Liste fallen. */
export function buildReels(level, tabu = null, source = data) {
  const lv = source.levels[level]
  const out = {}
  for (const r of REELS) {
    out[r] = lv[r].map(toItem).filter((it) => isAllowed(it.text + ' ' + it.label, tabu))
  }
  return out
}

export function reelsPlayable(reels) {
  return REELS.every((r) => reels[r].length > 0)
}

/** Ein Walzenergebnis: Index in der Walze oder 'joker'. */
export function pickSymbol(items, rng = Math.random) {
  if (rng() < JOKER_CHANCE) return 'joker'
  return Math.floor(rng() * items.length)
}

/**
 * Dreht alle nicht gehaltenen Walzen neu.
 * result: { aktion, stelle, dauer } mit Index oder 'joker'; held: { aktion: bool, … }
 */
export function spinReels(reels, previous = null, held = {}, rng = Math.random) {
  const result = {}
  for (const r of REELS) {
    result[r] = previous && held[r] && previous[r] !== undefined ? previous[r] : pickSymbol(reels[r], rng)
  }
  return result
}

export function symbolOf(reels, reel, value) {
  if (value === 'joker') return { id: 'joker', ...data.joker }
  return reels[reel][value]
}

export function jokerCount(result) {
  return REELS.filter((r) => result[r] === 'joker').length
}

/** Ergebnis als lesbarer Satz. */
export function composeResult(reels, result, otherName) {
  const part = (r) => {
    const s = symbolOf(reels, r, result[r])
    return s.id === 'joker' ? null : fillName(s.text, otherName)
  }
  const a = part('aktion')
  const s = part('stelle')
  const d = part('dauer')
  const jokers = jokerCount(result)
  if (jokers === 3) {
    return `Dreifach-Joker! Ihr beide entscheidet frei, was ${otherName} sich wünscht. Freiwillig und jugendfrei.`
  }
  const bits = [a ?? '(Joker: du darfst die Aktion frei wählen)', s ?? '(Joker: du wählst die Stelle)']
  let sentence = bits.join(' ')
  sentence += d ? ` – ${d}.` : ' – (Joker: du bestimmst, wie lange).'
  return sentence
}
