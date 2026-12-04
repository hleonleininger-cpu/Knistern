import { describe, it, expect } from 'vitest'
import { BUILTIN, buildPool, drawCard, builtinCount, remaining } from '../src/logic/deck.js'
import { LEVELS, isLevelLocked, safeLevel, unlockedLevels } from '../src/logic/levels.js'
import { nextTurn, fillName, cleanName } from '../src/logic/players.js'
import { isAllowed, addTabuWord, toggleTabuTheme } from '../src/logic/tabu.js'
import { buildReels, spinReels, composeResult, reelsPlayable, REELS } from '../src/logic/slots.js'
import { recordPlay, favoriteLevel, emptyStats } from '../src/logic/stats.js'
import { exportCards, parseCards } from '../src/logic/cardsIO.js'
import { reducer } from '../src/logic/reducer.js'
import { defaultState, hydrate, loadState, saveState } from '../src/logic/state.js'

const seq = (...v) => { let i = 0; return () => v[i++ % v.length] }

describe('Kartenbestand', () => {
  it('hat mindestens 400 Karten und jede Stufe/jeden Typ', () => {
    expect(builtinCount()).toBeGreaterThanOrEqual(400)
    for (const l of LEVELS) for (const t of ['wahrheit', 'pflicht', 'wer', 'noch']) {
      expect(BUILTIN[`${t}-${l.id}`]?.length, `${t}-${l.id}`).toBeGreaterThanOrEqual(10)
    }
  })
  it('enthält keine doppelten Karten innerhalb eines Stapels', () => {
    for (const [k, list] of Object.entries(BUILTIN)) expect(new Set(list).size, k).toBe(list.length)
  })
})

describe('Kartenziehen ohne Wiederholung', () => {
  it('zieht jede Karte genau einmal pro Runde', () => {
    const pool = buildPool('wahrheit', 'normal')
    let used = []
    const seen = new Set()
    for (let i = 0; i < pool.length; i++) {
      const r = drawCard(pool, used)
      expect(seen.has(r.card.id)).toBe(false)
      expect(r.reshuffled).toBe(false)
      seen.add(r.card.id)
      used = r.used
    }
    expect(remaining(pool, used)).toBe(0)
  })
  it('mischt nach der letzten Karte neu und wiederholt nicht sofort', () => {
    const pool = buildPool('pflicht', 'fun').slice(0, 3)
    let used = []
    let last
    for (let i = 0; i < 3; i++) { const r = drawCard(pool, used); used = r.used; last = r.card }
    const again = drawCard(pool, used)
    expect(again.reshuffled).toBe(true)
    expect(again.card.id).not.toBe(last.id)
    expect(again.used).toEqual([again.card.id])
  })
  it('liefert null bei leerem Stapel', () => {
    expect(drawCard([], []).card).toBeNull()
  })
  it('nimmt eigene Karten in den Stapel und filtert Tabus', () => {
    const custom = [{ id: 'c1', type: 'wahrheit', level: 'normal', text: 'Mein Papagei heißt Kuchen.' }]
    const pool = buildPool('wahrheit', 'normal', custom)
    expect(pool.some((c) => c.id === 'c1')).toBe(true)
    const tabu = addTabuWord({ themes: [], words: [] }, 'papagei')
    expect(buildPool('wahrheit', 'normal', custom, tabu).some((c) => c.id === 'c1')).toBe(false)
  })
  it('Tabu-Thema Küssen entfernt Kusskarten', () => {
    const tabu = toggleTabuTheme({ themes: [], words: [] }, 'kuesse')
    const pool = buildPool('pflicht', 'knistern', [], tabu)
    expect(pool.length).toBeGreaterThan(0)
    expect(pool.every((c) => isAllowed(c.text, tabu))).toBe(true)
    expect(pool.length).toBeLessThan(BUILTIN['pflicht-knistern'].length)
  })
})

describe('Stufensperre', () => {
  it('sperrt Knistern und Extrem, bis beide bestätigen', () => {
    expect(isLevelLocked('flirty', [false, false])).toBe(false)
    for (const l of ['knistern', 'extrem']) {
      expect(isLevelLocked(l, [false, false])).toBe(true)
      expect(isLevelLocked(l, [true, false])).toBe(true)
      expect(isLevelLocked(l, [false, true])).toBe(true)
      expect(isLevelLocked(l, [true, true])).toBe(false)
    }
    expect(unlockedLevels([true, false])).toEqual(['normal', 'fun', 'flirty'])
  })
  it('fällt auf die höchste erlaubte Stufe zurück', () => {
    expect(safeLevel('extrem', [true, false])).toBe('flirty')
    expect(safeLevel('extrem', [true, true])).toBe('extrem')
  })
  it('Reducer lehnt gesperrte Stufe ab und setzt zurück, wenn Bestätigung fehlt', () => {
    let s = defaultState()
    expect(reducer(s, { type: 'SET_LEVEL', level: 'extrem' }).level).toBe('normal')
    s = reducer(s, { type: 'CONFIRM_AGE', index: 0, value: true })
    s = reducer(s, { type: 'CONFIRM_AGE', index: 1, value: true })
    s = reducer(s, { type: 'SET_LEVEL', level: 'extrem' })
    expect(s.level).toBe('extrem')
    s = reducer(s, { type: 'CONFIRM_AGE', index: 1, value: false })
    expect(s.level).toBe('flirty')
  })
  it('hydrate setzt gespeicherte gesperrte Stufe zurück', () => {
    expect(hydrate({ level: 'extrem', age: [true, false] }).level).toBe('flirty')
  })
})

describe('Spielerwechsel', () => {
  it('wechselt 0 ↔ 1 und ersetzt {x}', () => {
    expect(nextTurn(0)).toBe(1)
    expect(nextTurn(1)).toBe(0)
    expect(fillName('Küss {x}. Danke, {x}!', 'Lena')).toBe('Küss Lena. Danke, Lena!')
    expect(cleanName('   ', 'Person 1')).toBe('Person 1')
  })
  it('DONE wechselt den Zug, zählt die Karte und leert die aktuelle Karte', () => {
    let s = defaultState()
    s = reducer(s, { type: 'SET_CARD', slot: 'card', key: 'wahrheit-normal', used: ['a'], card: { id: 'a', text: 't' } })
    s = reducer(s, { type: 'DONE', game: 'karten', level: 'normal', now: 1000 })
    expect(s.session.turn).toBe(1)
    expect(s.session.card).toBeNull()
    expect(s.stats.cardsPlayed).toBe(1)
    expect(s.session.used['wahrheit-normal']).toEqual(['a'])
  })
  it('STOP beendet sofort jede aktuelle Karte', () => {
    let s = defaultState()
    s = reducer(s, { type: 'SET_CARD', slot: 'card', key: 'k', used: [], card: { id: 'a', text: 't' } })
    s = reducer(s, { type: 'SET_CARD', slot: 'wer', key: 'w', used: [], card: { id: 'b', text: 't' } })
    s = reducer(s, { type: 'STOP' })
    expect(s.session.card).toBeNull()
    expect(s.session.wer.card).toBeNull()
    expect(s.stopTick).toBe(1)
  })
})

describe('Slots', () => {
  const reels = buildReels('flirty')
  it('hat auf jeder Stufe spielbare Walzen', () => {
    for (const l of LEVELS) expect(reelsPlayable(buildReels(l.id))).toBe(true)
  })
  it('hält Walzen beim zweiten Dreh fest', () => {
    const first = spinReels(reels, null, {}, seq(0.5, 0.2, 0.9, 0.3, 0.6, 0.4))
    const second = spinReels(reels, first, { aktion: true, dauer: true }, seq(0.5, 0.5, 0.5, 0.5))
    expect(second.aktion).toBe(first.aktion)
    expect(second.dauer).toBe(first.dauer)
  })
  it('Joker erscheint bei niedrigem Zufallswert', () => {
    const r = spinReels(reels, null, {}, () => 0.01)
    expect(REELS.every((k) => r[k] === 'joker')).toBe(true)
    expect(composeResult(reels, r, 'Max')).toContain('Dreifach-Joker')
  })
  it('baut einen Satz mit Namen', () => {
    const r = { aktion: 0, stelle: 1, dauer: 2 }
    const text = composeResult(reels, r, 'Max')
    expect(text).toContain('Max')
    expect(text).not.toContain('{x}')
  })
  it('lässt Tabus aus den Walzen fallen', () => {
    const tabu = toggleTabuTheme({ themes: [], words: [] }, 'kuesse')
    const r = buildReels('knistern', tabu)
    expect(r.aktion.every((i) => !/küss/i.test(i.text))).toBe(true)
  })
})

describe('Statistik', () => {
  it('zählt Karten, Stufen und Abende', () => {
    let st = emptyStats()
    st = recordPlay(st, 'karten', 'flirty', 1000)
    st = recordPlay(st, 'karten', 'flirty', 2000)
    st = recordPlay(st, 'slots', 'fun', 3000)
    expect(st.cardsPlayed).toBe(3)
    expect(st.evenings).toBe(1)
    expect(favoriteLevel(st)).toBe('flirty')
    st = recordPlay(st, 'karten', 'fun', 3000 + 7 * 3600 * 1000)
    expect(st.evenings).toBe(2)
  })
})

describe('Eigene Karten: Export und Import', () => {
  it('Rundreise ohne Verlust, Duplikate und kaputte Zeilen werden gezählt', () => {
    const cards = [
      { id: '1', type: 'wahrheit', level: 'fun', text: 'Was ist dein Lieblingstier?' },
      { id: '2', type: 'pflicht', level: 'flirty', text: 'Sag etwas | mit senkrechtem Strich.' },
    ]
    const txt = exportCards(cards)
    const back = parseCards(txt)
    expect(back.cards.map((c) => [c.type, c.level, c.text])).toEqual(cards.map((c) => [c.type, c.level, c.text]))
    const again = parseCards(txt + '\nkaputt\nfoo|bar|x', cards)
    expect(again.cards).toHaveLength(0)
    expect(again.duplicates).toBe(2)
    expect(again.invalid).toBe(2)
  })
})

describe('Speichern', () => {
  it('stellt den Zustand nach dem Neuladen wieder her', () => {
    const mem = new Map()
    const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) }
    let s = defaultState()
    s = reducer(s, { type: 'SETUP', players: ['Anna', 'Ben'], firstTurn: 1 })
    s = reducer(s, { type: 'SET_SETTING', key: 'vibrate', value: false })
    saveState(s, storage)
    const loaded = loadState(storage)
    expect(loaded.players).toEqual(['Anna', 'Ben'])
    expect(loaded.session.turn).toBe(1)
    expect(loaded.settings.vibrate).toBe(false)
    expect(loaded.setupDone).toBe(true)
  })
  it('übersteht kaputte Daten', () => {
    const storage = { getItem: () => '{kaputt', setItem() {} }
    expect(loadState(storage).setupDone).toBe(false)
  })
})
