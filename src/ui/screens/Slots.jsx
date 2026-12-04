import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../../store.jsx'
import { REELS, REEL_LABELS, buildReels, reelsPlayable, spinReels, symbolOf, composeResult, jokerCount } from '../../logic/slots.js'
import { otherIndex } from '../../logic/players.js'
import TurnBar from '../components/TurnBar.jsx'
import HeatBar from '../components/HeatBar.jsx'
import Reel from '../components/Reel.jsx'
import { sound, buzz, prefersReducedMotion } from '../feedback.js'

const DURATIONS = { aktion: 1100, stelle: 1550, dauer: 2000 }

export default function Slots() {
  const { state, actions } = useStore()
  const { session, players, level, tabu, sip, stopTick } = state
  const slots = session.slots
  const reels = useMemo(() => buildReels(level, tabu), [level, tabu])
  const playable = reelsPlayable(reels)

  const [spinning, setSpinning] = useState(false)
  const [ids, setIds] = useState({ aktion: 0, stelle: 0, dauer: 0 })
  const pending = useRef(0)
  const idRef = useRef(0)

  // Stufe gewechselt oder Stopp gedrückt: laufende Drehung abbrechen.
  const result = slots.result && slots.level === level ? slots.result : null
  useEffect(() => {
    if (slots.result && slots.level && slots.level !== level) actions.dispatch({ type: 'PATCH_GAME', game: 'slots', patch: { result: null, held: {}, spun: false, secondUsed: false } })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level])
  useEffect(() => {
    setSpinning(false)
    pending.current = 0
    setIds({ aktion: 0, stelle: 0, dauer: 0 })
  }, [stopTick, level])

  // Klacker-Geräusch und leichte Haptik, solange es dreht.
  useEffect(() => {
    if (!spinning) return
    const t = setInterval(() => {
      sound.tick()
      buzz(6)
    }, 130)
    return () => clearInterval(t)
  }, [spinning])

  const spin = (kind) => {
    if (!playable || spinning) return
    const fresh = kind !== 'second'
    const held = fresh ? {} : slots.held
    const next = spinReels(reels, fresh ? null : result, held)
    const spinReelsList = REELS.filter((r) => !held[r])
    if (spinReelsList.length === 0) return
    if (kind === 'swap' && sip) {
      actions.sip(1)
      actions.toast(`Tauschen kostet einen Schluck für ${players[session.turn]} 🥤`)
    }
    actions.dispatch({
      type: 'PATCH_GAME', game: 'slots',
      patch: { result: next, level, held: {}, spun: true, secondUsed: kind === 'second' },
    })
    pending.current = spinReelsList.length
    idRef.current += 1
    setSpinning(true)
    setIds((p) => {
      const n = { ...p }
      for (const r of spinReelsList) n[r] = idRef.current
      return n
    })
    sound.flip()
    buzz([20, 30, 20])
    if (prefersReducedMotion()) return
  }

  const reelStopped = (r) => {
    sound.stop3()
    buzz(25)
    pending.current -= 1
    if (pending.current <= 0) {
      setSpinning(false)
      const cur = ref.current
      if (cur && jokerCount(cur) > 0) {
        sound.joker()
        buzz([30, 40, 30, 40, 90])
      } else {
        sound.win()
        buzz([20, 40, 60])
      }
    }
  }
  const ref = useRef(result)
  ref.current = result

  const toggleHold = (r) => {
    if (spinning || !result || slots.secondUsed) return
    actions.dispatch({ type: 'PATCH_GAME', game: 'slots', patch: { held: { ...slots.held, [r]: !slots.held[r] } } })
    sound.pop()
    buzz(8)
  }

  const turn = session.turn
  const other = players[otherIndex(turn)]
  const showDone = result && !spinning
  const heldCount = REELS.filter((r) => slots.held[r]).length
  const jokers = result ? jokerCount(result) : 0
  const canSecond = showDone && !slots.secondUsed && heldCount < 3

  return (
    <div className="screen-body">
      <HeatBar />
      <TurnBar />
      <p className="whose">{players[turn]} dreht, {other} bekommt</p>

      {!playable ? (
        <div className="notice warn">Mit euren Tabus bleibt auf dieser Stufe keine Walze übrig. Lockert die Tabu-Liste unter Mehr.</div>
      ) : (
        <div className={'machine' + (spinning ? ' spinning' : '')}>
          <div className="reels">
            {REELS.map((r) => (
              <Reel
                key={r}
                label={REEL_LABELS[r]}
                items={reels[r]}
                symbol={result ? symbolOf(reels, r, result[r]) : null}
                spinId={ids[r]}
                duration={DURATIONS[r]}
                onStop={() => reelStopped(r)}
                held={Boolean(slots.held[r])}
                canHold={Boolean(showDone && !slots.secondUsed)}
                onHold={() => toggleHold(r)}
              />
            ))}
          </div>
          {showDone && !slots.secondUsed && <p className="muted small center">Tippt unter einer Walze auf „Halten“ und dreht die anderen nochmal. Das geht einmal pro Runde.</p>}
        </div>
      )}

      {showDone && (
        <div className={'result' + (jokers ? ' has-joker' : '')} aria-live="polite">
          {jokers > 0 && <div className="joker-banner">🃏 {jokers === 3 ? 'Dreifach-Joker!' : 'Joker!'}</div>}
          <p className="result-text">{composeResult(reels, result, other)}</p>
          <p className="muted small">Freiwillig. Tauschen oder Stopp ist immer okay.</p>
        </div>
      )}

      <div className="actions">
        {!result ? (
          <button className="btn primary block big" disabled={!playable || spinning} onClick={() => spin('first')}>
            {spinning ? 'Dreht …' : 'Drehen'}
          </button>
        ) : (
          <>
            <button className="btn primary block" disabled={spinning} onClick={() => actions.done('slots')}>Erledigt, weiter</button>
            <div className="btn-row">
              <button className="btn secondary" disabled={!canSecond} onClick={() => spin('second')}>
                Zweiter Dreh{heldCount ? ` (${3 - heldCount})` : ''}
              </button>
              <button className="btn secondary" disabled={spinning} onClick={() => spin('swap')}>
                Tauschen{sip ? ' 🥤' : ''}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
