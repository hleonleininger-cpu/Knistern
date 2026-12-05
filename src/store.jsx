import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { reducer } from './logic/reducer.js'
import { loadState, saveState } from './logic/state.js'
import { buildPool, buildMixPool, buildStackPool, NEAR_TYPES, drawCard, poolKey, remaining } from './logic/deck.js'
import * as dg from './logic/deckgame.js'
import * as ms from './logic/missions.js'
import { dueFavorite } from './logic/favorites.js'
import * as wu from './logic/wunsch.js'
import { getLevel } from './logic/levels.js'
import { setFeedbackSettings, sound, buzz, buzzStop } from './ui/feedback.js'

const Ctx = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => loadState())
  const ref = useRef(state)
  ref.current = state
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    setFeedbackSettings(state.settings)
    document.documentElement.style.setProperty('--fs', String(state.settings.fontScale))
  }, [state.settings])

  useEffect(() => {
    document.documentElement.style.setProperty('--glow', getLevel(state.level).color)
  }, [state.level])

  const showToast = useCallback((msg, kind = 'info') => {
    clearTimeout(toastTimer.current)
    setToast({ msg, kind, id: Date.now() })
    toastTimer.current = setTimeout(() => setToast(null), 3200)
  }, [])

  const actions = useMemo(() => {
    const get = () => ref.current
    return {
      dispatch,
      toast: showToast,
      /** Zieht eine Karte (slot: 'card' | 'wer' | 'noch') ohne Wiederholung. */
      draw(slot, type) {
        const s = get()
        const level = s.level
        const pool = buildPool(type, level, s.custom, s.tabu)
        const key = poolKey(type, level)
        const fav = dueFavorite(s.favorites, s.session.favSeen, { now: Date.now(), startedAt: s.session.startedAt, level, age: s.age, tabu: s.tabu })
        const r = fav ? { card: fav, used: [...(s.session.used[key] || []), fav.id], reshuffled: false } : drawCard(pool, s.session.used[key] || [])
        if (!r.card) {
          showToast('Zu viele Tabus: für diese Stufe ist keine Karte übrig.', 'warn')
          return { empty: true }
        }
        dispatch({
          type: 'SET_CARD',
          slot,
          key,
          used: r.used,
          card: { id: r.card.id, type: fav ? fav.type : type, level: fav ? fav.level : level, text: r.card.text, by: s.session.turn },
        })
        sound.flip()
        buzz(12)
        if (r.reshuffled) showToast('Alle Karten durch. Der Stapel wurde neu gemischt.')
        return { empty: false, reshuffled: r.reshuffled }
      },
      poolInfo(type) {
        const s = get()
        const pool = buildPool(type, s.level, s.custom, s.tabu)
        return { total: pool.length, left: remaining(pool, s.session.used[poolKey(type, s.level)] || []) }
      },
      done(game) {
        const s = get()
        dispatch({ type: 'DONE', game, level: s.level, now: Date.now() })
        sound.done()
        buzz(15)
      },
      /** Der Stopp-Knopf: beendet sofort alles, was gerade läuft. */
      stop() {
        dispatch({ type: 'STOP' })
        sound.stop()
        buzzStop()
        buzz([60])
        showToast('Gestoppt. Alles gut. Weiter nur, wenn ihr beide wollt.', 'stop')
      },
      sip(n = 1) {
        dispatch({ type: 'SIP', n })
      },

      // ---- Karten-Modi (Dirty Mind, Chemistry Test, Poker Face, Mix) ----
      /** Stapel und Ziehoptionen für einen Modus, passend zur aktuellen Stufe. */
      gameSetup(mode) {
        const s = get()
        const g = s.session.games[mode]
        if (mode === 'wirspiel') {
          return { pool: wu.matchPool(s.session.games.wir?.matches, s.tabu, wu.allWishes(s.custom)), opts: { firstBy: s.session.turn, level: s.level, type: 'wunsch' }, game: g }
        }
        const near = mode === 'runde' ? (g?.cats?.length ? g.cats : NEAR_TYPES) : NEAR_TYPES.includes(mode) ? [mode] : null
        const pool = near
          ? buildStackPool(near, s.level, { custom: s.custom, tabu: s.tabu, age: s.age })
          : mode === 'mix'
            ? buildMixPool(g?.sources ?? ['wahrheit', 'pflicht'], s.level, { custom: s.custom, favorites: s.favorites, categories: s.categories, tabu: s.tabu, age: s.age })
            : buildPool(mode, s.level, s.custom, s.tabu).map((c) => ({ ...c, type: mode, level: s.level }))
        const force = ['mission', 'wir'].includes(mode) ? null : dueFavorite(s.favorites, s.session.favSeen, { now: Date.now(), startedAt: s.session.startedAt, level: s.level, age: s.age, tabu: s.tabu })
        return { pool, opts: { firstBy: s.session.turn, level: s.level, type: mode, force }, game: g }
      },
      gameStart(mode, extra = {}) {
        const { pool, opts } = this.gameSetup(mode)
        if (pool.length === 0) {
          showToast('Zu viele Tabus: für diese Auswahl ist keine Karte übrig.', 'warn')
          return
        }
        dispatch({ type: 'GAME_SET', mode, game: dg.drawNew(dg.newGame(extra), pool, opts) })
        sound.flip()
        buzz(12)
      },
      gameMove(mode, how) {
        const { pool, opts, game } = this.gameSetup(mode)
        if (!game) return
        let g = game
        if (how === 'back') g = dg.goBack(g)
        else {
          const cur = dg.currentEntry(g)
          if (cur && !cur.counted && !cur.skipped && !g.stopped) {
            g = dg.patchCurrent(g, { counted: true })
            dispatch({ type: 'PLAY_COUNT', game: mode, level: cur.level, now: Date.now() })
          }
          g = how === 'skip' ? dg.skip(g, pool, opts) : dg.goNext(g, pool, opts)
          if (g.exhausted && !game.exhausted) showToast('Alle Karten gespielt. Mehr gibt es in dieser Auswahl nicht.')
        }
        dispatch({ type: 'GAME_SET', mode, game: g })
        sound.flip()
        buzz(10)
      },
      gamePatch(mode, patch) {
        const game = get().session.games[mode]
        dispatch({ type: 'GAME_SET', mode, game: { ...(game || {}), ...patch } })
      },
      gameRate(mode, patch) {
        const game = get().session.games[mode]
        if (!game) return
        dispatch({ type: 'GAME_SET', mode, game: dg.patchCurrent(game, patch) })
        sound.pop()
        buzz(8)
      },
      gameJump(mode, i) {
        const game = get().session.games[mode]
        if (game) dispatch({ type: 'GAME_SET', mode, game: dg.jumpTo(game, i) })
      },

      // ---- Secret Mission ----
      missionPool() {
        const s = get()
        return buildPool('mission', s.level, s.custom, s.tabu)
      },
      missionStart(perPlayer) {
        const s = get()
        const pool = this.missionPool()
        if (pool.length < 2) {
          showToast('Zu viele Tabus: es gibt nicht genug Missionen.', 'warn')
          return
        }
        dispatch({ type: 'GAME_SET', mode: 'mission', game: ms.deal({ ...ms.newMissionGame(perPlayer) }, pool, s.level) })
        sound.win()
        buzz([20, 40, 60])
      },
      missionDo(fn) {
        const s = get()
        const g = s.session.games.mission
        if (!g) return
        const next = fn(g, this.missionPool(), s.level)
        dispatch({ type: 'GAME_SET', mode: 'mission', game: next })
        if (next.exhausted && !g.exhausted) showToast('Keine weiteren Missionen in dieser Stufe.')
      },
      missionStatus(who, idx, status) {
        const s = get()
        const g = s.session.games.mission
        const before = g.players[who][idx]
        const next = ms.setStatus(g, who, idx, status)
        dispatch({ type: 'GAME_SET', mode: 'mission', game: next })
        if (!before.counted && next.players[who][idx].counted) {
          dispatch({ type: 'PLAY_COUNT', game: 'mission', level: before.level, now: Date.now() })
          sound.win()
          buzz([20, 40, 60])
        }
      },
      wirStart() {
        const s = get()
        const items = wu.wishItems(s.level, s.age, s.tabu, s.custom)
        if (items.length < 3) { showToast('Zu wenige Ideen in dieser Stufe oder Auswahl.', 'warn'); return }
        dispatch({ type: 'GAME_SET', mode: 'wir', game: wu.newWish(items) })
        dispatch({ type: 'GAME_RESET', mode: 'wirspiel' })
        sound.flip(); buzz(10)
      },
      wirAnswer(value) {
        const g = get().session.games.wir
        if (!g || g.phase !== 'rate') return
        dispatch({ type: 'GAME_SET', mode: 'wir', game: wu.setAnswer(g, value) })
        sound.pop(); buzz(8)
      },
      wirBack() {
        const g = get().session.games.wir
        if (g) dispatch({ type: 'GAME_SET', mode: 'wir', game: wu.backOne(g) })
      },
      wirContinue() {
        const g = get().session.games.wir
        if (g?.phase === 'handover') dispatch({ type: 'GAME_SET', mode: 'wir', game: { ...g, phase: 'rate' } })
      },
      favToggle(card) {
        dispatch({ type: 'FAV_TOGGLE', fav: { id: card.id, type: card.type, level: card.level, text: card.text }, now: Date.now() })
        sound.pop()
        buzz(8)
      },
    }
  }, [showToast])

  const value = useMemo(() => ({ state, actions, toast }), [state, actions, toast])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  return useContext(Ctx)
}
