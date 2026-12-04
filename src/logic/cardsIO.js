import { LEVEL_IDS } from './levels.js'
import { CARD_TYPES } from './deck.js'

export const EXPORT_HEADER = 'KNISTERABEND-KARTEN v2'
const LEGACY_HEADER = 'KNISTERABEND-KARTEN v1'
const TYPES = Object.keys(CARD_TYPES)

export function newCardId() {
  return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

export function normalizeText(t) {
  return String(t ?? '').replace(/\s+/g, ' ').trim()
}

/**
 * Format v2: eine Karte pro Zeile: art|stufe|kategorie|text (Kategorie darf leer sein).
 * Format v1 (art|stufe|text) wird beim Import weiter gelesen.
 * `categories` ist die Liste der Kategorien ({ id, name }), damit Namen statt IDs exportiert werden.
 */
export function exportCards(cards, categories = []) {
  const name = (id) => categories.find((c) => c.id === id)?.name ?? ''
  const lines = cards.map((c) => `${c.type}|${c.level}|${name(c.cat).replace(/\|/g, '/')}|${normalizeText(c.text)}`)
  return [EXPORT_HEADER, ...lines].join('\n')
}

/**
 * Liest Exporttext (v2 oder v1). Ungültige Zeilen werden gezählt, nicht eingelesen.
 * Doppelte (Typ, Stufe, Text) werden übersprungen, auch gegen `existing`.
 * Kategorien kommen als Name in `catName`; das Anlegen übernimmt der Aufrufer.
 */
export function parseCards(text, existing = []) {
  const seen = new Set(existing.map((c) => `${c.type}|${c.level}|${c.text.toLowerCase()}`))
  const cards = []
  let invalid = 0
  let duplicates = 0
  let v2 = false
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    if (line === EXPORT_HEADER) { v2 = true; continue }
    if (line === LEGACY_HEADER) { v2 = false; continue }
    const parts = line.split('|')
    let type, level, catName = '', body
    if (v2) {
      if (parts.length < 4) { invalid++; continue }
      ;[type, level, catName] = parts.slice(0, 3).map((x) => x.trim())
      body = normalizeText(parts.slice(3).join('|'))
    } else {
      if (parts.length < 3) { invalid++; continue }
      ;[type, level] = parts.slice(0, 2).map((x) => x.trim())
      body = normalizeText(parts.slice(2).join('|'))
    }
    type = type.toLowerCase()
    level = level.toLowerCase()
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
    cards.push({ id: newCardId(), type, level, text: body, ...(catName ? { catName: catName.slice(0, 24) } : {}) })
  }
  return { cards, invalid, duplicates }
}

export function newCategoryId() {
  return 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}
