import { LEVEL_IDS } from './levels.js'

export const EXPORT_HEADER = 'KNISTERABEND-KARTEN v1'
const TYPES = ['wahrheit', 'pflicht', 'wer', 'noch']

export function newCardId() {
  return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

export function normalizeText(t) {
  return String(t ?? '').replace(/\s+/g, ' ').trim()
}

/** Format: eine Karte pro Zeile: typ|stufe|Text */
export function exportCards(cards) {
  const lines = cards.map((c) => `${c.type}|${c.level}|${normalizeText(c.text)}`)
  return [EXPORT_HEADER, ...lines].join('\n')
}

/**
 * Liest Exporttext. Ungültige Zeilen werden gezählt, nicht eingelesen.
 * Doppelte (Typ, Stufe, Text) werden übersprungen, auch gegen `existing`.
 */
export function parseCards(text, existing = []) {
  const seen = new Set(existing.map((c) => `${c.type}|${c.level}|${c.text.toLowerCase()}`))
  const cards = []
  let invalid = 0
  let duplicates = 0
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line === EXPORT_HEADER || line.startsWith('#')) continue
    const first = line.indexOf('|')
    const second = line.indexOf('|', first + 1)
    if (first < 0 || second < 0) {
      invalid++
      continue
    }
    const type = line.slice(0, first).trim().toLowerCase()
    const level = line.slice(first + 1, second).trim().toLowerCase()
    const body = normalizeText(line.slice(second + 1))
    if (!TYPES.includes(type) || !LEVEL_IDS.includes(level) || body.length < 3 || body.length > 400) {
      invalid++
      continue
    }
    const key = `${type}|${level}|${body.toLowerCase()}`
    if (seen.has(key)) {
      duplicates++
      continue
    }
    seen.add(key)
    cards.push({ id: newCardId(), type, level, text: body })
  }
  return { cards, invalid, duplicates }
}
