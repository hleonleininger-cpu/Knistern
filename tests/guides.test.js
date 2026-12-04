import { describe, it, expect } from 'vitest'
import { GUIDES } from '../src/ui/guides.js'
import { TILES } from '../src/ui/tiles.js'

describe('Erklärung und Anleitung', () => {
  const games = TILES.filter((t) => t.id !== 'eigene')
  it('gibt es für jedes Spiel auf der Startseite', () => {
    for (const t of games) expect(GUIDES[t.id], t.id).toBeTruthy()
  })
  it('hat je Spiel Erklärung, genauere Erklärung und mindestens vier Schritte', () => {
    for (const t of games) {
      const g = GUIDES[t.id]
      expect(g.explain.length, t.id).toBeGreaterThan(30)
      expect(g.more.length, t.id).toBeGreaterThan(g.explain.length)
      expect(g.steps.length, t.id).toBeGreaterThanOrEqual(4)
      for (const s of g.steps) expect(s.length).toBeGreaterThan(8)
    }
  })
  it('hat keine Anleitung ohne Kachel', () => {
    const ids = new Set(TILES.map((t) => t.id))
    for (const id of Object.keys(GUIDES)) expect(ids.has(id), id).toBe(true)
  })
  it('erzwingt nichts: Nähe-Spiele nennen Freiwilligkeit oder Überspringen', () => {
    for (const id of ['flirt', 'romantic', 'bold', 'runde']) {
      const all = GUIDES[id].explain + GUIDES[id].more + GUIDES[id].steps.join(' ')
      expect(/Überspringen|Pass|freiwillig|Angebot|nicht mitmach|jederzeit/i.test(all), id).toBe(true)
    }
  })
})
