import { describe, it, expect } from 'vitest'
import { extremOk } from '../src/logic/deck.js'
import { WISHES, allWishes, wishItems, newWish, setAnswer, computeMatches, backOne, matchPool } from '../src/logic/wunsch.js'
import { GUIDES } from '../src/ui/guides.js'
import { TILES } from '../src/ui/tiles.js'

const ADULT = [true, true]
const play = (items, a0, a1) => {
  let g = newWish(items)
  for (const id of g.items) g = setAnswer(g, a0(id))
  expect(g.phase).toBe('handover')
  expect(g.who).toBe(1)
  g = { ...g, phase: 'rate' }
  for (const id of newWish(items).items) g = setAnswer(g, a1(id))
  return g
}

describe('Nur wir: Ja, Vielleicht, Nein', () => {
  it('hat genug Ideen, aufsteigend nach Stufe, mit Guide und Kachel', () => {
    expect(WISHES.length).toBeGreaterThanOrEqual(30)
    expect(GUIDES.wir.steps.length).toBeGreaterThanOrEqual(4)
    expect(TILES.some((t) => t.id === 'wir')).toBe(true)
  })
  it('hält 18+-Stufen zurück, bis beide bestätigt haben', () => {
    expect(wishItems('extrem', [true, false]).every((w) => !['knistern', 'extrem'].includes(w.level))).toBe(true)
    expect(wishItems('extrem', ADULT).length).toBe(WISHES.filter((w) => w.level !== 'extrem' || extremOk(w.text)).length)
    expect(wishItems('normal', ADULT).every((w) => w.level === 'normal')).toBe(true)
  })
  it('beachtet Tabus', () => {
    const items = wishItems('extrem', ADULT, { themes: ['massage', 'ausziehen'], words: [] })
    expect(items.length).toBeLessThan(WISHES.length)
    expect(items.some((w) => /massage|striptease|ausziehen/i.test(w.text))).toBe(false)
  })
  it('zeigt nur Treffer: ein Nein von einer Person macht die Idee unsichtbar', () => {
    const items = wishItems('flirty', ADULT)
    const ids = items.map((w) => w.id)
    const g = play(items, (id) => (ids.indexOf(id) % 3 === 0 ? 'nein' : 'ja'), (id) => (ids.indexOf(id) % 3 === 1 ? 'vielleicht' : 'ja'))
    expect(g.phase).toBe('result')
    const matchIds = g.matches.map((m) => m.id)
    for (const [i, id] of ids.entries()) {
      if (i % 3 === 0) expect(matchIds).not.toContain(id)
      else expect(matchIds).toContain(id)
    }
    expect(g.matches.find((m) => m.id === ids[2]).both).toBe(true)
    expect(g.matches.find((m) => m.id === ids[1]).both).toBe(false)
  })
  it('verwirft die Einzelantworten nach der Auswertung', () => {
    const items = wishItems('fun', ADULT)
    const g = play(items, () => 'ja', () => 'nein')
    expect(g.matches).toEqual([])
    expect(g.answers).toBeUndefined()
    expect(g.items).toBeUndefined()
  })
  it('lässt Antworten ändern und zählt einen Treffer nur, wenn beide geantwortet haben', () => {
    const items = wishItems('normal', ADULT)
    let g = newWish(items)
    g = setAnswer(g, 'nein')
    g = backOne(g)
    g = setAnswer(g, 'ja')
    expect(g.answers[0][items[0].id]).toBe('ja')
    expect(computeMatches([{ a: 'ja' }, {}], ['a'])).toEqual([])
  })
  it('baut aus den Treffern Spielkarten mit eigener Stufe', () => {
    const pool = matchPool([{ id: WISHES[0].id, both: true }, { id: WISHES[8].id, both: false }])
    expect(pool.map((c) => c.badge)).toEqual(['Beide Ja', 'Vielleicht dabei'])
    expect(pool[1].level).toBe(WISHES[8].level)
    expect(matchPool(null)).toEqual([])
  })
  it('nimmt eigene Ideen auf und beachtet Stufe, Sperre und Tabus', () => {
    const custom = [
      { id: 'c1', type: 'wunsch', level: 'normal', text: 'Eine eigene Idee zum Kuscheln.' },
      { id: 'c2', type: 'wunsch', level: 'extrem', text: 'Eine eigene heiße Idee.' },
      { id: 'c3', type: 'flirt', level: 'normal', text: 'Andere Art.' },
    ]
    const base = wishItems('flirty', ADULT).length
    expect(wishItems('flirty', ADULT, null, custom).length).toBe(base + 1)
    expect(wishItems('extrem', [true, false], null, custom).some((w) => w.id === 'c2')).toBe(false)
    expect(wishItems('extrem', ADULT, null, custom).some((w) => w.id === 'c2')).toBe(true)
    expect(wishItems('extrem', ADULT, { themes: [], words: ['kuscheln'] }, custom).some((w) => w.id === 'c1')).toBe(false)
    const pool = matchPool([{ id: 'c1', both: true }], null, allWishes(custom))
    expect(pool[0].text).toBe('Eine eigene Idee zum Kuscheln.')
  })
})
