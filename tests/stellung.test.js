import { describe, it, expect } from 'vitest'
import { DEFAULT_FOREPLAY, TIME_RANGES, pickSeconds, pickCard, formatTime } from '../src/logic/stellung.js'
import { buildMixPool } from '../src/logic/deck.js'
import { TILES } from '../src/ui/tiles.js'

describe('Stellungswürfel', () => {
  it('würfelt Zeiten im Bereich in 30-Sekunden-Schritten', () => {
    for (const r of TIME_RANGES) for (const x of [0, 0.3, 0.99]) {
      const s = pickSeconds(r, () => x)
      expect(s).toBeGreaterThanOrEqual(r.min * 60)
      expect(s).toBeLessThanOrEqual(r.max * 60)
      expect(s % 30).toBe(0)
    }
  })
  it('zieht ohne Wiederholung und mischt neu, wenn alle durch sind', () => {
    const list = [{ id: 'a' }, { id: 'b' }]
    const r1 = pickCard(list, [], () => 0)
    const r2 = pickCard(list, r1.used, () => 0)
    expect(new Set([r1.card.id, r2.card.id]).size).toBe(2)
    const r3 = pickCard(list, r2.used, () => 0)
    expect(r3.card.id).not.toBe(r2.card.id)
    expect(pickCard([], []).card).toBeNull()
  })
  it('formatiert Zeit und hat zärtliche Standard-Vorspielkarten', () => {
    expect(formatTime(125)).toBe('2:05')
    expect(DEFAULT_FOREPLAY.length).toBeGreaterThanOrEqual(6)
  })
  it('Stellungs-Karten tauchen in anderen Spielen nicht auf', () => {
    const custom = [{ id: 's1', type: 'stellung', level: 'fun', text: 'x', cat: 'k' }]
    const pool = buildMixPool(['cat:k', 'fav'], 'extrem', { custom, favorites: [{ id: 's1', type: 'stellung', level: 'fun', text: 'x' }], categories: [{ id: 'k', name: 'K' }] })
    expect(pool.length).toBe(0)
    expect(TILES.some((t) => t.id === 'stell')).toBe(true)
  })
})
