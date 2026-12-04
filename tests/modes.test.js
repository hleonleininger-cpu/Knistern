import { describe, it, expect } from 'vitest'
import { BUILTIN, buildPool, buildMixPool, CARD_TYPES } from '../src/logic/deck.js'
import { LEVELS } from '../src/logic/levels.js'
import * as dg from '../src/logic/deckgame.js'
import * as ms from '../src/logic/missions.js'
import { reducer } from '../src/logic/reducer.js'
import { defaultState, hydrate } from '../src/logic/state.js'
import { exportCards, parseCards } from '../src/logic/cardsIO.js'

const poolOf = (mode, level = 'flirty') => buildPool(mode, level).map((c) => ({ ...c, type: mode, level }))
const opts = (level = 'flirty', type = 'dirty') => ({ firstBy: 0, level, type })

describe('Neue Karteninhalte', () => {
  it('hat für jeden neuen Modus jede Stufe mit Karten, ohne Dubletten', () => {
    for (const mode of ['dirty', 'chemie', 'poker', 'mission']) {
      expect(CARD_TYPES[mode]).toBeTruthy()
      for (const l of LEVELS) {
        const list = BUILTIN[`${mode}-${l.id}`]
        expect(list?.length, `${mode}-${l.id}`).toBeGreaterThanOrEqual(8)
        expect(new Set(list).size).toBe(list.length)
      }
    }
  })
})

describe('Spiel-Engine: Ziehen, Zurück, Überspringen', () => {
  it('zieht in einer Runde nie dieselbe Karte zweimal und endet, wenn der Stapel leer ist', () => {
    const pool = poolOf('dirty')
    let g = dg.drawNew(dg.newGame(), pool, opts())
    const seen = new Set([dg.currentEntry(g).id])
    while (!g.ended) {
      g = dg.goNext(g, pool, opts())
      if (!g.ended) {
        const id = dg.currentEntry(g).id
        expect(seen.has(id)).toBe(false)
        seen.add(id)
      }
    }
    expect(seen.size).toBe(pool.length)
    expect(g.exhausted).toBe(true)
  })
  it('Zurück und Vor laufen durch den Verlauf, ohne neu zu ziehen', () => {
    const pool = poolOf('chemie')
    let g = dg.drawNew(dg.newGame(), pool, opts('flirty', 'chemie'))
    g = dg.goNext(g, pool, opts('flirty', 'chemie'))
    g = dg.goNext(g, pool, opts('flirty', 'chemie'))
    const ids = g.history.map((e) => e.id)
    g = dg.goBack(g)
    g = dg.goBack(g)
    expect(g.index).toBe(0)
    expect(dg.goBack(g).index).toBe(0)
    g = dg.goNext(g, pool, opts())
    expect(g.index).toBe(1)
    expect(g.history.map((e) => e.id)).toEqual(ids)
    expect(g.used).toEqual(ids)
  })
  it('Überspringen markiert die Karte und zieht eine neue; sie kommt nicht wieder', () => {
    const pool = poolOf('poker')
    let g = dg.drawNew(dg.newGame(), pool, opts('flirty', 'poker'))
    const first = dg.currentEntry(g).id
    g = dg.skip(g, pool, opts('flirty', 'poker'))
    expect(g.history[0].skipped).toBe(true)
    expect(dg.currentEntry(g).id).not.toBe(first)
    expect(g.used).toContain(first)
  })
  it('wechselt den Fragenden bei jeder neuen Karte', () => {
    const pool = poolOf('poker')
    let g = dg.drawNew(dg.newGame(), pool, { firstBy: 1, level: 'flirty', type: 'poker' })
    g = dg.goNext(g, pool, opts())
    g = dg.goNext(g, pool, opts())
    expect(g.history.map((e) => e.by)).toEqual([1, 0, 1])
  })
  it('Stopp beendet die Karte sofort und wertet sie nicht', () => {
    const pool = poolOf('dirty')
    let g = dg.drawNew(dg.newGame(), pool, opts())
    g = dg.patchCurrent(g, { award: 0 })
    g = dg.stopCurrent(g)
    expect(g.stopped).toBe(true)
    expect(dg.currentEntry(g).skipped).toBe(true)
    expect(dg.scoresOf('dirty', g.history).scores).toEqual([0, 0])
    expect(dg.goNext(g, pool, opts()).stopped).toBe(false)
  })
})

describe('Punktesystem', () => {
  it('Dirty Mind: Punkt je Person oder für beide, übersprungene zählen nicht', () => {
    const h = [
      { by: 0, award: 0 }, { by: 1, award: 1 }, { by: 0, award: 'both' }, { by: 1, award: 0, skipped: true }, { by: 0, award: null },
    ]
    expect(dg.scoresOf('dirty', h).scores).toEqual([2, 2])
  })
  it('Poker Face: ernst bleibt Punkt für die antwortende Person, Lachen für die fragende', () => {
    const h = [{ by: 0, result: 'ernst' }, { by: 0, result: 'gelacht' }, { by: 1, result: 'ernst' }]
    // by=0 fragt, 1 antwortet. ernst: 1 +1; gelacht: 0 +1; by=1 fragt, 0 antwortet, ernst: 0 +1
    expect(dg.scoresOf('poker', h).scores).toEqual([2, 1])
  })
  it('Chemistry Test: Treffer zählen gemeinsam', () => {
    expect(dg.scoresOf('chemie', [{ result: 'match' }, { result: 'nomatch' }, { result: 'match' }]).shared).toBe(2)
  })
  it('Punkte bleiben nach Zurück korrekt, weil sie aus dem Verlauf folgen', () => {
    const pool = poolOf('dirty')
    let g = dg.drawNew(dg.newGame(), pool, opts())
    g = dg.patchCurrent(g, { award: 1 })
    g = dg.goNext(g, pool, opts())
    g = dg.goBack(g)
    expect(dg.scoresOf('dirty', g.history).scores).toEqual([0, 1])
  })
})

describe('Secret Mission', () => {
  const pool = buildPool('mission', 'fun')
  it('verteilt beiden gleich viele, nie dieselbe Mission doppelt', () => {
    const g = ms.deal(ms.newMissionGame(3), pool, 'fun')
    expect(g.players[0]).toHaveLength(3)
    expect(g.players[1]).toHaveLength(3)
    const ids = [...g.players[0], ...g.players[1]].map((m) => m.id)
    expect(new Set(ids).size).toBe(6)
  })
  it('Überspringen ersetzt durch eine neue, ungenutzte Mission', () => {
    let g = ms.deal(ms.newMissionGame(1), pool, 'fun')
    const old = g.players[0][0].id
    g = ms.skipMission(g, 0, 0, pool, 'fun')
    expect(g.players[0][0].status).toBe('skipped')
    expect(g.players[0]).toHaveLength(2)
    expect(g.players[0][1].id).not.toBe(old)
  })
  it('zählt geschaffte Missionen und merkt sich, dass sie gezählt wurden', () => {
    let g = ms.deal(ms.newMissionGame(2), pool, 'fun')
    g = ms.setStatus(g, 1, 0, 'done')
    g = ms.setStatus(g, 1, 1, 'done')
    expect(ms.missionScores(g)).toEqual([0, 2])
    expect(g.players[1][0].counted).toBe(true)
    expect(ms.openCount(g, 0)).toBe(2)
  })
  it('meldet Erschöpfung, wenn der Stapel leer ist', () => {
    let g = { ...ms.newMissionGame(1), started: true }
    for (let i = 0; i < pool.length; i++) g = ms.addMission(g, 0, pool, 'fun')
    expect(g.players[0]).toHaveLength(pool.length)
    expect(ms.addMission(g, 0, pool, 'fun').exhausted).toBe(true)
  })
})

describe('Mix und Kategorien', () => {
  const custom = [
    { id: 'c1', type: 'pflicht', level: 'normal', text: 'Eigene Karte A', cat: 'k1' },
    { id: 'c2', type: 'wahrheit', level: 'fun', text: 'Eigene Karte B', cat: 'k1' },
    { id: 'c3', type: 'pflicht', level: 'extrem', text: 'Eigene Karte C', cat: 'k1' },
    { id: 'c4', type: 'wahrheit', level: 'normal', text: 'Ohne Kategorie' },
  ]
  const categories = [{ id: 'k1', name: 'Urlaub' }]
  it('mischt mehrere Quellen und dedupliziert', () => {
    const p = buildMixPool(['dirty', 'cat:k1', 'dirty'], 'fun', { custom, categories })
    expect(p.filter((c) => c.type === 'dirty').length).toBe(BUILTIN['dirty-fun'].length)
    expect(p.some((c) => c.id === 'c1' && c.badge === 'Urlaub')).toBe(true)
    expect(p.some((c) => c.id === 'c2')).toBe(true)
    expect(new Set(p.map((c) => c.id)).size).toBe(p.length)
  })
  it('Kategorie-Karten höherer Stufe fehlen, bis die Stufe erreicht und freigeschaltet ist', () => {
    expect(buildMixPool(['cat:k1'], 'fun', { custom, categories }).some((c) => c.id === 'c3')).toBe(false)
    expect(buildMixPool(['cat:k1'], 'extrem', { custom, categories, age: [false, true] }).some((c) => c.id === 'c3')).toBe(false)
    expect(buildMixPool(['cat:k1'], 'extrem', { custom, categories, age: [true, true] }).some((c) => c.id === 'c3')).toBe(true)
  })
  it('Favoriten als Quelle und Tabus greifen', () => {
    const favorites = [{ id: 'x', type: 'wer', level: 'normal', text: 'Wer würde eher Papageien lieben?' }]
    expect(buildMixPool(['fav'], 'fun', { favorites }).map((c) => c.id)).toEqual(['x'])
    expect(buildMixPool(['fav'], 'fun', { favorites, tabu: { themes: [], words: ['papagei'] } })).toHaveLength(0)
  })
})

describe('Favoriten, Kategorien, Spielstand im Reducer', () => {
  it('Favorit setzen und wieder entfernen', () => {
    const fav = { id: 'a#1', type: 'pflicht', level: 'fun', text: 'Text' }
    let s = reducer(defaultState(), { type: 'FAV_TOGGLE', fav })
    expect(s.favorites).toHaveLength(1)
    s = reducer(s, { type: 'FAV_TOGGLE', fav })
    expect(s.favorites).toHaveLength(0)
  })
  it('Kategorie löschen behält die Karten, entfernt nur die Zuordnung', () => {
    let s = defaultState()
    s = reducer(s, { type: 'CAT_ADD', cat: { id: 'k1', name: 'Reise' } })
    s = reducer(s, { type: 'CUSTOM_ADD', card: { id: 'c1', type: 'pflicht', level: 'fun', text: 'Hallo Welt', cat: 'k1' } })
    s = reducer(s, { type: 'CAT_DELETE', id: 'k1' })
    expect(s.categories).toHaveLength(0)
    expect(s.custom).toHaveLength(1)
    expect(s.custom[0].cat).toBeUndefined()
  })
  it('Karte löschen entfernt auch den Favoriten; Bearbeiten aktualisiert ihn', () => {
    let s = defaultState()
    s = reducer(s, { type: 'CUSTOM_ADD', card: { id: 'c1', type: 'pflicht', level: 'fun', text: 'Alt' } })
    s = reducer(s, { type: 'FAV_TOGGLE', fav: { id: 'c1', type: 'pflicht', level: 'fun', text: 'Alt' } })
    s = reducer(s, { type: 'CUSTOM_UPDATE', card: { id: 'c1', text: 'Neu' } })
    expect(s.favorites[0].text).toBe('Neu')
    s = reducer(s, { type: 'CUSTOM_DELETE', id: 'c1' })
    expect(s.favorites).toHaveLength(0)
  })
  it('Stopp beendet laufende Karten in allen Karten-Modi, Missionen bleiben', () => {
    const pool = poolOf('dirty')
    let s = defaultState()
    s = reducer(s, { type: 'GAME_SET', mode: 'dirty', game: dg.drawNew(dg.newGame(), pool, opts()) })
    const m = ms.deal(ms.newMissionGame(1), buildPool('mission', 'fun'), 'fun')
    s = reducer(s, { type: 'GAME_SET', mode: 'mission', game: m })
    s = reducer(s, { type: 'STOP' })
    expect(s.session.games.dirty.stopped).toBe(true)
    expect(s.session.games.mission.players[0]).toHaveLength(1)
  })
  it('Spielstand übersteht Speichern und Laden (hydrate)', () => {
    const pool = poolOf('dirty')
    let s = defaultState()
    s = reducer(s, { type: 'GAME_SET', mode: 'dirty', game: dg.drawNew(dg.newGame(), pool, opts()) })
    const back = hydrate(JSON.parse(JSON.stringify(s)))
    expect(back.session.games.dirty.history).toHaveLength(1)
    expect(hydrate({ favorites: [{ nope: 1 }], categories: 'x' }).favorites).toEqual([])
  })
})

describe('Export/Import v2 mit Kategorien', () => {
  it('exportiert Kategorienamen und liest sie wieder ein; v1 bleibt lesbar', () => {
    const cards = [{ id: '1', type: 'dirty', level: 'fun', text: 'Test | mit Strich', cat: 'k1' }, { id: '2', type: 'poker', level: 'normal', text: 'Ohne Kategorie' }]
    const txt = exportCards(cards, [{ id: 'k1', name: 'Urlaub' }])
    const r = parseCards(txt)
    expect(r.cards.map((c) => [c.type, c.level, c.catName ?? null, c.text])).toEqual([
      ['dirty', 'fun', 'Urlaub', 'Test | mit Strich'],
      ['poker', 'normal', null, 'Ohne Kategorie'],
    ])
    const legacy = parseCards('KNISTERABEND-KARTEN v1\nmission|flirty|Bring {x} zum Lachen.')
    expect(legacy.cards).toHaveLength(1)
    expect(legacy.cards[0].type).toBe('mission')
  })
})
