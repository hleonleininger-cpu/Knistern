import { useState } from 'react'
import { LEVELS, getLevel, isLevelLocked } from '../../logic/levels.js'
import { useStore } from '../../store.jsx'
import Flames from './Flames.jsx'
import Modal from './Modal.jsx'
import { IconLock } from '../icons.jsx'
import { sound, buzz } from '../feedback.js'

export default function HeatBar() {
  const { state, actions } = useStore()
  const [gate, setGate] = useState(null)
  const lv = getLevel(state.level)
  const idx = LEVELS.findIndex((l) => l.id === lv.id)

  const pick = (id) => {
    if (isLevelLocked(id, state.age)) {
      setGate(id)
      return
    }
    actions.dispatch({ type: 'SET_LEVEL', level: id })
    sound.pop()
    buzz(10)
  }

  return (
    <div className="heat" style={{ '--heat': lv.color }}>
      <div className="heat-track" aria-hidden="true">
        <div className="heat-marker" style={{ left: `${(idx + 0.5) * 20}%` }} />
      </div>
      <div className="heat-row" role="radiogroup" aria-label="Hitze-Stufe">
        {LEVELS.map((l) => {
          const locked = isLevelLocked(l.id, state.age)
          return (
            <button
              key={l.id}
              role="radio"
              aria-checked={state.level === l.id}
              aria-label={`${l.name}${locked ? ', gesperrt, ab 18' : ''}`}
              className={'heat-btn' + (state.level === l.id ? ' on' : '') + (locked ? ' locked' : '')}
              style={{ '--c': l.color }}
              onClick={() => pick(l.id)}
            >
              <span className="heat-flames"><Flames level={l.id} size={11} /></span>
              <span className="heat-name">{l.name}{locked && <IconLock width={12} height={12} />}</span>
            </button>
          )
        })}
      </div>
      <p className="heat-hint"><strong style={{ color: lv.color }}>{lv.name}:</strong> {lv.hint}</p>
      {gate && <AgeGate target={gate} onClose={() => setGate(null)} />}
    </div>
  )
}

export function AgeGate({ target, onClose }) {
  const { state, actions } = useStore()
  const [a, setA] = useState(state.age[0])
  const [b, setB] = useState(state.age[1])
  const lv = getLevel(target)
  const both = a && b
  const confirm = () => {
    actions.dispatch({ type: 'CONFIRM_AGE', index: 0, value: true })
    actions.dispatch({ type: 'CONFIRM_AGE', index: 1, value: true })
    actions.dispatch({ type: 'SET_LEVEL', level: target })
    onClose()
  }
  return (
    <Modal title={`${lv.name} ist ab 18`} onClose={onClose}>
      <p>Diese Stufe wird sinnlicher und gewagter. Sie bleibt jugendfrei im Ton, aber nur für Erwachsene gedacht. Beide müssen bestätigen.</p>
      <label className="check-row">
        <input type="checkbox" checked={a} onChange={(e) => setA(e.target.checked)} />
        <span><strong>{state.players[0]}</strong> ist 18 oder älter</span>
      </label>
      <label className="check-row">
        <input type="checkbox" checked={b} onChange={(e) => setB(e.target.checked)} />
        <span><strong>{state.players[1]}</strong> ist 18 oder älter</span>
      </label>
      <p className="muted small">Alles Körperliche ist freiwillig. Mit dem Stopp-Knopf unten in der Mitte ist jede Karte sofort beendet.</p>
      <button className="btn primary block" disabled={!both} onClick={confirm}>Freischalten</button>
      <button className="btn ghost block" onClick={onClose}>Lieber nicht</button>
    </Modal>
  )
}
