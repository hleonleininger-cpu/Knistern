import { describe, it, expect } from 'vitest'
import { dueFavorite, FAV_DUE_MS } from '../src/logic/favorites.js'
import { newGame, drawNew } from '../src/logic/deckgame.js'
import { buildPool, extremOk, BUILTIN } from '../src/logic/deck.js'
import { reducer } from '../src/logic/reducer.js'
import { defaultState } from '../src/logic/state.js'
import { wishItems } from '../src/logic/wunsch.js'

const fav = { id: 'pflicht-fun#1', type: 'pflicht', level: 'fun', text: 'Test {x}', since: 1000 }
const ctx = (now, extra = {}) => ({ now, startedAt: 0, level: 'flirty', age: [true, true], tabu: null, ...extra })

describe('Favoriten kommen innerhalb von 30 Minuten', () => {
  it('ist vorher nicht fällig, danach schon', () => {
    expect(dueFavorite([fav], [], ctx(1000 + FAV_DUE_MS - 1))).toBeNull()
    expect(dueFavorite([fav], [], ctx(1000 + FAV_DUE_MS))?.id).toBe(fav.id)
    expect(FAV_DUE_MS).toBeLessThan(30 * 60 * 1000)
  })
  it('zählt ab Abendbeginn, wenn der später liegt', () => {
    expect(dueFavorite([fav], [], ctx(FAV_DUE_MS + 1000, { startedAt: 500000 }))).toBeNull()
  })
  it('ignoriert gezeigte, zu hohe, gesperrte und tabuisierte Favoriten', () => {
    const t = 1000 + FAV_DUE_MS
    expect(dueFavorite([fav], [fav.id], ctx(t))).toBeNull()
    expect(dueFavorite([{ ...fav, level: 'extrem' }], [], ctx(t))).toBeNull()
    expect(dueFavorite([{ ...fav, level: 'knistern' }], [], ctx(t, { level: 'extrem', age: [false, false] }))).toBeNull()
    expect(dueFavorite([fav], [], ctx(t, { tabu: { themes: [], words: ['test'] } }))).toBeNull()
  })
  it('drawNew zieht den erzwungenen Favoriten als Nächstes, einmal', () => {
    const pool = [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }]
    const g = drawNew(newGame(), pool, { type: 'pflicht', level: 'fun', force: { ...fav, badge: 'Favorit' } })
    expect(g.history[0].id).toBe(fav.id)
    expect(g.history[0].badge).toBe('Favorit')
    const g2 = drawNew(g, pool, { type: 'pflicht', level: 'fun', force: fav })
    expect(g2.history[1].id).not.toBe(fav.id)
  })
  it('merkt sich gezeigte Favoriten im Reducer', () => {
    let s = { ...defaultState(), favorites: [fav] }
    s = reducer(s, { type: 'SET_CARD', slot: 'card', key: 'k', used: [], card: { id: fav.id, text: 'x' } })
    expect(s.session.favSeen).toEqual([fav.id])
    s = reducer(s, { type: 'SET_CARD', slot: 'card', key: 'k', used: [], card: { id: fav.id, text: 'x' } })
    expect(s.session.favSeen).toEqual([fav.id])
  })
  it('FAV_TOGGLE speichert den Zeitpunkt', () => {
    const s = reducer(defaultState(), { type: 'FAV_TOGGLE', fav: { id: 'x', type: 'pflicht', level: 'fun', text: 't' }, now: 42 })
    expect(s.favorites[0].since).toBe(42)
  })
})

describe('Extrem: nur Küssen, Rummachen, Anfassen, Ausziehen', () => {
  it('filtert eingebaute Extrem-Karten, lässt andere Stufen und eigene Karten unberührt', () => {
    const extrem = buildPool('pflicht', 'extrem', [], null)
    expect(extrem.length).toBeGreaterThan(5)
    extrem.forEach((c) => expect(extremOk(c.text)).toBe(true))
    expect(buildPool('pflicht', 'flirty', [], null).length).toBe(BUILTIN['pflicht-flirty'].length)
    const own = [{ id: 'c1', type: 'pflicht', level: 'extrem', text: 'Etwas ganz anderes' }]
    expect(buildPool('pflicht', 'extrem', own, null).some((c) => c.id === 'c1')).toBe(true)
  })
  it('Nur wir: eingebaute Extrem-Ideen passen ebenfalls', () => {
    const items = wishItems('extrem', [true, true], null).filter((w) => w.level === 'extrem')
    expect(items.length).toBeGreaterThan(0)
    items.forEach((w) => expect(extremOk(w.text)).toBe(true))
  })
})

describe('Fotos an eigenen Karten', () => {
  it('wandern aus eigenen Karten in Stapel und Kartenverlauf', () => {
    const img = 'data:image/jpeg;base64,AAAA'
    const own = [{ id: 'c1', type: 'dirty', level: 'normal', text: 'Mit Bild', img }, { id: 'c2', type: 'dirty', level: 'normal', text: 'Ohne Bild' }]
    const pool = buildPool('dirty', 'normal', own, null).filter((c) => c.custom)
    expect(pool.find((c) => c.id === 'c1').img).toBe(img)
    expect(pool.find((c) => c.id === 'c2').img).toBeUndefined()
    const g = drawNew(newGame(), pool.filter((c) => c.id === 'c1'), { type: 'dirty', level: 'normal' })
    expect(g.history[0].img).toBe(img)
    expect(drawNew(newGame(), pool.filter((c) => c.id === 'c2'), { type: 'dirty', level: 'normal' }).history[0].img).toBeNull()
  })
})
