import { describe, it, expect } from 'vitest'
import { BUILTIN, CARD_TYPES, NEAR_TYPES, buildStackPool, buildMixPool, MIX_TYPES, extremOk } from '../src/logic/deck.js'
import { LEVELS, LEVEL_IDS } from '../src/logic/levels.js'
import * as dg from '../src/logic/deckgame.js'
import { isAllowed } from '../src/logic/tabu.js'
import { reducer } from '../src/logic/reducer.js'
import { defaultState } from '../src/logic/state.js'

const ADULT = [true, true]
const rngSeq = () => { let i = 0; return () => ((i++ * 0.37) % 1) }

describe('Nähe-Kategorien: Inhalt', () => {
  it('kennt Flirty, Romantic und Bold als Kartenarten und im Mix', () => {
    expect(NEAR_TYPES).toEqual(['flirt', 'romantic', 'bold'])
    for (const t of NEAR_TYPES) { expect(CARD_TYPES[t]).toBeTruthy(); expect(MIX_TYPES).toContain(t) }
  })
  it('hat je Kategorie mindestens 30 verschiedene Karten, auch ohne 18+-Stufen', () => {
    for (const t of NEAR_TYPES) {
      const all = LEVELS.flatMap((l) => BUILTIN[`${t}-${l.id}`] || [])
      expect(all.length).toBeGreaterThanOrEqual(30)
      expect(new Set(all).size).toBe(all.length)
      const open = buildStackPool([t], 'flirty', {}, BUILTIN, ).length
      expect(open).toBeGreaterThanOrEqual(30)
    }
  })
  it('hat keine Dubletten zwischen den drei Kategorien', () => {
    const all = NEAR_TYPES.flatMap((t) => LEVELS.flatMap((l) => BUILTIN[`${t}-${l.id}`] || []))
    expect(new Set(all).size).toBe(all.length)
  })
  it('erzwingt nichts: kein Alkohol, kein Schluck, keine Strafe oder Pflicht durch Verlieren', () => {
    const bad = /alkohol|schluck|trink|betrunken|strafe|verlier|muss(t)? du|zwang(?!)/i
    for (const t of NEAR_TYPES) for (const l of LEVELS) for (const c of BUILTIN[`${t}-${l.id}`]) {
      // „Kein Zwang“ ist erlaubt, ansonsten darf nichts nach Zwang klingen
      expect(bad.test(c.replace(/Kein Zwang/g, '')), c).toBe(false)
    }
  })
  it('hält intime Aufgaben in den 18+-Stufen und formuliert sie freiwillig', () => {
    const intim = /strip|massage|massier|ausz|ohne kleidung|nackt|unterwäsche/i
    for (const t of NEAR_TYPES) for (const l of ['normal', 'fun', 'flirty']) {
      for (const c of BUILTIN[`${t}-${l}`]) expect(intim.test(c), `${t}-${l}: ${c}`).toBe(false)
    }
    const found = NEAR_TYPES.flatMap((t) => BUILTIN[`${t}-extrem`]).filter((c) => /strip|ohne kleidung|nackt/i.test(c))
    expect(found.length).toBeGreaterThanOrEqual(4)
    for (const c of found) expect(/wenn|nur|möchte|magst|mögen|erlaubt|okay|zustimmt|vorher|wohlfühl|Ablehnen/i.test(c), c).toBe(true)
  })
})

describe('Nähe-Kategorien: Stapel', () => {
  it('wächst mit der Stufe und lässt gesperrte Stufen draußen', () => {
    const n = (lv, age = ADULT) => buildStackPool(['flirt'], lv, { age }).length
    expect(n('normal')).toBe(10)
    expect(n('flirty')).toBe(30)
    expect(n('extrem')).toBe(40 + BUILTIN['flirt-extrem'].filter(extremOk).length) // auf Extrem bleiben nur Karten über Küssen, Rummachen, Anfassen, Ausziehen
    expect(n('extrem', [true, false])).toBe(30)
  })
  it('gibt jeder Karte ihre eigene Stufe und Art', () => {
    const pool = buildStackPool(['bold', 'romantic'], 'fun', {})
    expect(pool.length).toBe(40)
    expect(new Set(pool.map((c) => c.type))).toEqual(new Set(['bold', 'romantic']))
    expect(new Set(pool.map((c) => c.level))).toEqual(new Set(['normal', 'fun']))
  })
  it('beachtet Tabus: Striptease und Massage lassen sich ausschließen', () => {
    const all = buildStackPool(NEAR_TYPES, 'extrem', { age: ADULT }).length
    const tabu = { themes: ['ausziehen', 'massage'], words: [] }
    const pool = buildStackPool(NEAR_TYPES, 'extrem', { age: ADULT, tabu })
    expect(pool.length).toBeLessThan(all)
    for (const c of pool) expect(isAllowed(c.text, tabu)).toBe(true)
    expect(pool.some((c) => /striptease|massage/i.test(c.text))).toBe(false)
  })
  it('nimmt eigene Karten dieser Arten bis zur gewählten Stufe auf', () => {
    const custom = [
      { id: 'c1', type: 'flirt', level: 'normal', text: 'Eigene Flirt-Karte' },
      { id: 'c2', type: 'flirt', level: 'extrem', text: 'Zu heiß' },
      { id: 'c3', type: 'bold', level: 'normal', text: 'Andere Art' },
    ]
    const pool = buildStackPool(['flirt'], 'flirty', { custom })
    expect(pool.some((c) => c.id === 'c1')).toBe(true)
    expect(pool.some((c) => c.id === 'c2' || c.id === 'c3')).toBe(false)
  })
  it('lässt sich im Mix als Quelle wählen', () => {
    const pool = buildMixPool(['flirt', 'bold'], 'flirty', {})
    expect(pool.length).toBe(20)
  })
})

describe('Nähe-Kategorien: Spielablauf', () => {
  const pool = buildStackPool(NEAR_TYPES, 'extrem', { age: ADULT })
  it('wiederholt keine Karte und endet bei der gewünschten Kartenzahl', () => {
    let g = dg.newGame({ limit: 10 })
    const r = rngSeq()
    g = dg.drawNew(g, pool, { firstBy: 0 }, r)
    for (let i = 0; i < 20 && !g.ended; i++) g = dg.goNext(g, pool, { firstBy: 0 }, r)
    expect(g.ended).toBe(true)
    expect(g.finished).toBe(true)
    expect(g.history.length).toBe(10)
    expect(new Set(g.history.map((e) => e.id)).size).toBe(10)
  })
  it('zählt übersprungene Karten nicht auf die Kartenzahl', () => {
    let g = dg.drawNew(dg.newGame({ limit: 3 }), pool, { firstBy: 0 }, rngSeq())
    g = dg.skip(g, pool, { firstBy: 0 }, rngSeq())
    g = dg.skip(g, pool, { firstBy: 0 }, rngSeq())
    expect(g.ended).toBe(false)
    expect(g.history.length).toBe(3)
    g = dg.goNext(g, pool, { firstBy: 0 }, rngSeq())
    g = dg.goNext(g, pool, { firstBy: 0 }, rngSeq())
    g = dg.goNext(g, pool, { firstBy: 0 }, rngSeq())
    expect(g.finished).toBe(true)
  })
  it('ohne Limit spielt der ganze Stapel, dann ist Schluss', () => {
    let g = dg.drawNew(dg.newGame(), pool, { firstBy: 0 }, Math.random)
    while (!g.ended) g = dg.goNext(g, pool, { firstBy: 0 }, Math.random)
    expect(g.exhausted).toBe(true)
    expect(g.history.length).toBe(pool.length)
  })
  it('vergibt keine Punkte', () => {
    for (const m of ['flirt', 'romantic', 'bold', 'runde']) expect(dg.SCORING[m]).toBe(false)
  })
  it('Zurück, Vor und Stopp funktionieren auch hier', () => {
    let g = dg.drawNew(dg.newGame(), pool, { firstBy: 0 }, rngSeq())
    g = dg.goNext(g, pool, { firstBy: 0 }, rngSeq())
    const second = dg.currentEntry(g).id
    g = dg.goBack(g)
    expect(dg.currentEntry(g).id).not.toBe(second)
    g = dg.goNext(g, pool, { firstBy: 0 }, rngSeq())
    expect(dg.currentEntry(g).id).toBe(second)
    g = dg.stopCurrent(g)
    expect(g.stopped).toBe(true)
    expect(dg.currentEntry(g).skipped).toBe(true)
  })
  it('speichert Kartenzahl und Kategorien im Spielstand und behält Favoriten', () => {
    let s = reducer(defaultState(), { type: 'GAME_SET', mode: 'runde', game: { limit: 10, cats: ['bold'] } })
    expect(s.session.games.runde.cats).toEqual(['bold'])
    s = reducer(s, { type: 'FAV_TOGGLE', fav: { id: 'bold-normal#1', type: 'bold', level: 'normal', text: 'x' } })
    expect(s.favorites.length).toBe(1)
  })
})
