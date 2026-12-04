import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { reducer } from './logic/reducer.js'
import { loadState, saveState } from './logic/state.js'
import { buildPool, drawCard, poolKey, remaining } from './logic/deck.js'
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
        const r = drawCard(pool, s.session.used[key] || [])
        if (!r.card) {
          showToast('Zu viele Tabus: für diese Stufe ist keine Karte übrig.', 'warn')
          return { empty: true }
        }
        dispatch({
          type: 'SET_CARD',
          slot,
          key,
          used: r.used,
          card: { id: r.card.id, type, level, text: r.card.text, by: s.session.turn },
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
    }
  }, [showToast])

  const value = useMemo(() => ({ state, actions, toast }), [state, actions, toast])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  return useContext(Ctx)
}
