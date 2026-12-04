import { useStore } from '../../store.jsx'
import { IconSwap } from '../icons.jsx'

export default function TurnBar({ label = 'ist dran' }) {
  const { state, actions } = useStore()
  const { players, session } = state
  return (
    <div className="turnbar">
      <div className="turn-names" aria-live="polite">
        {players.map((p, i) => (
          <span key={i} className={'turn-chip' + (session.turn === i ? ' active' : '')}>
            <span className="avatar" aria-hidden="true">{p.slice(0, 1).toUpperCase()}</span>
            <span className="turn-name">{p}</span>
          </span>
        ))}
      </div>
      <button className="icon-btn" onClick={() => actions.dispatch({ type: 'SWAP_TURN' })} aria-label={`Zug wechseln. Gerade dran: ${players[session.turn]}`}>
        <IconSwap />
      </button>
      <span className="sr-only">{players[session.turn]} {label}</span>
    </div>
  )
}
