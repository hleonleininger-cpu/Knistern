import { useStore } from '../../store.jsx'
import { fillName, otherIndex } from '../../logic/players.js'
import { getLevel } from '../../logic/levels.js'
import { CARD_TYPES } from '../../logic/deck.js'
import TurnBar from '../components/TurnBar.jsx'
import HeatBar from '../components/HeatBar.jsx'
import FlipCard from '../components/FlipCard.jsx'

export default function Cards() {
  const { state, actions } = useStore()
  const { session, players, sip } = state
  const card = session.card
  const me = players[card ? card.by : session.turn]
  const other = players[otherIndex(card ? card.by : session.turn)]
  const info = actions.poolInfo(card?.type || 'wahrheit')
  const lv = getLevel(state.level)

  const pick = (type) => actions.draw('card', type)
  const random = () => pick(Math.random() < 0.5 ? 'wahrheit' : 'pflicht')
  const swap = () => {
    if (!card) return
    if (sip) actions.sip(1)
    actions.draw('card', card.type)
  }

  return (
    <div className="screen-body">
      <HeatBar />
      <TurnBar />

      <div className="stage">
        <p className="whose">{me}, du bist dran</p>
        <FlipCard card={card} badge={card ? CARD_TYPES[card.type].label : ''} text={card ? fillName(card.text, other) : ''}>
          {card && (
            <p className="card-foot">
              {card.type === 'pflicht' ? 'Freiwillig. Tauschen ist jederzeit okay.' : 'Du darfst auch passen und tauschen.'}
            </p>
          )}
        </FlipCard>
        {!card && <p className="muted center small">Wahrheit, Pflicht oder Zufall. {info.total} Karten in {lv.name}.</p>}
        {card && <p className="muted center small">Noch {info.left} {info.left === 1 ? 'Karte' : 'Karten'} in dieser Runde</p>}
      </div>

      <div className="actions">
        {!card ? (
          <>
            <div className="btn-row">
              <button className="btn truth" onClick={() => pick('wahrheit')}>Wahrheit</button>
              <button className="btn dare" onClick={() => pick('pflicht')}>Pflicht</button>
            </div>
            <button className="btn primary block" onClick={random}>Zufall</button>
          </>
        ) : (
          <>
            <button className="btn primary block" onClick={() => actions.done('karten')}>Erledigt, weiter</button>
            <button className="btn secondary block" onClick={swap}>
              Tauschen{sip ? ' (1 Schluck 🥤)' : ''}
            </button>
          </>
        )}
        <button className="link" onClick={() => actions.dispatch({ type: 'NEW_ROUND' })}>Stapel neu mischen</button>
      </div>
    </div>
  )
}
