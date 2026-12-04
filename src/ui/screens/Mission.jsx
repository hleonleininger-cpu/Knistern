import { useEffect, useState } from 'react'
import { useStore } from '../../store.jsx'
import { MODES } from '../modes.js'
import { missionScores, openCount, addMission, skipMission } from '../../logic/missions.js'
import { otherIndex, fillName } from '../../logic/players.js'
import { getLevel } from '../../logic/levels.js'
import HeatBar from '../components/HeatBar.jsx'
import Flames from '../components/Flames.jsx'
import Modal from '../components/Modal.jsx'
import { BackBar } from './DeckGame.jsx'
import { Segmented } from '../components/common.jsx'

const STATUS = { open: 'offen', done: 'geschafft', skipped: 'übersprungen' }

export default function Mission({ onBack }) {
  const { state, actions } = useStore()
  const { players, stopTick } = state
  const game = state.session.games.mission
  const cfg = MODES.mission
  const [who, setWho] = useState(null) // Person, deren Missionen gerade privat offen sind
  const [per, setPer] = useState(2)

  // Stopp schließt den privaten Blick sofort.
  useEffect(() => { setWho(null) }, [stopTick])

  const head = <BackBar onBack={onBack} title={cfg.title} icon={cfg.icon} />

  if (!game || !game.started) {
    const pool = actions.missionPool()
    return (
      <div className="game">
        {head}
        <HeatBar />
        <div className="panel intro">
          <p>{cfg.intro}</p>
          <ul className="plain muted small">{cfg.rules.map((r) => <li key={r}>{r}</li>)}</ul>
          <p className="muted small">Wie viele Missionen pro Person?</p>
          <Segmented label="Missionen pro Person" value={per} onChange={setPer} options={[1, 2, 3].map((n) => ({ id: n, label: `${n}` }))} />
          <p className="muted small">{pool.length} Missionen in dieser Stufe</p>
        </div>
        <div className="actions">
          <button className="btn primary block big" disabled={pool.length < 2} onClick={() => actions.missionStart(per)}>Missionen verteilen</button>
        </div>
      </div>
    )
  }

  const scores = missionScores(game)

  if (game.ended) {
    return (
      <div className="game">
        {head}
        <div className="panel">
          <h2 className="display">Auswertung</h2>
          <div className="score big">
            <span><b>{scores[0]}</b> {players[0]}</span><span className="score-unit">geschafft</span><span>{players[1]} <b>{scores[1]}</b></span>
          </div>
          {[0, 1].map((p) => (
            <div key={p} className="mission-final">
              <h3 className="section-title">{players[p]}</h3>
              <ul className="plain">
                {game.players[p].map((m) => (
                  <li key={m.id}><span className={'tag ' + m.status}>{STATUS[m.status]}</span> {fillName(m.text, players[otherIndex(p)])}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="actions">
          <button className="btn secondary block" onClick={() => actions.missionDo((g) => ({ ...g, ended: false }))}>Weiterspielen</button>
          <button className="btn primary block" onClick={() => actions.dispatch({ type: 'GAME_RESET', mode: 'mission' })}>Neues Spiel</button>
        </div>
      </div>
    )
  }

  if (game.paused) {
    return (
      <div className="game">
        {head}
        <div className="panel center">
          <h2 className="display">Pause</h2>
          <p className="muted">Missionen sind verdeckt. Eure Aufgaben laufen weiter.</p>
        </div>
        <div className="actions">
          <button className="btn primary block big" onClick={() => actions.missionDo((g) => ({ ...g, paused: false }))}>Weiterspielen</button>
        </div>
      </div>
    )
  }

  return (
    <div className="game">
      {head}
      <div className="score">
        <span><b>{scores[0]}</b> {players[0]}</span><span className="score-unit">geschafft</span><span>{players[1]} <b>{scores[1]}</b></span>
      </div>

      <div className="stage">
        <p className="muted center">Jede Person schaut nur auf die eigene Mission. Handy bitte weitergeben.</p>
        {[0, 1].map((p) => (
          <div className="mission-card" key={p}>
            <div className="mission-top">
              <span className="avatar" aria-hidden="true">{players[p].slice(0, 1).toUpperCase()}</span>
              <div>
                <strong>{players[p]}</strong>
                <p className="muted small">{openCount(game, p)} offen · {scores[p]} geschafft</p>
              </div>
            </div>
            <button className="btn secondary block" onClick={() => setWho(p)}>Missionen von {players[p]} ansehen</button>
          </div>
        ))}
      </div>

      <div className="actions">
        <div className="link-row">
          <button className="link" onClick={() => actions.missionDo((g) => ({ ...g, paused: true }))}>Pause</button>
          <button className="link" onClick={() => actions.missionDo((g) => ({ ...g, ended: true }))}>Spiel beenden</button>
        </div>
      </div>

      {who !== null && <PrivateView who={who} onClose={() => setWho(null)} />}
    </div>
  )
}

function PrivateView({ who, onClose }) {
  const { state, actions } = useStore()
  const { players, level } = state
  const game = state.session.games.mission
  const list = game.players[who]
  const [ready, setReady] = useState(false)
  const [i, setI] = useState(() => Math.max(0, list.findIndex((m) => m.status === 'open')))
  const idx = Math.min(i, list.length - 1)
  const m = list[idx]
  const name = players[who]

  if (!ready) {
    return (
      <Modal title={`Nur für ${name}`} onClose={onClose}>
        <p>Bist du {name}? Dann bitte kurz die andere Person wegschauen lassen und aufdecken.</p>
        <button className="btn primary block big" onClick={() => setReady(true)}>Ja, aufdecken</button>
        <button className="btn ghost block" onClick={onClose}>Abbrechen</button>
      </Modal>
    )
  }

  const draw = () => actions.missionDo((g, pool, lv) => {
    const next = addMission(g, who, pool, lv)
    return next
  })
  const pending = list.length

  return (
    <Modal title={`Missionen von ${name}`} onClose={onClose}>
      {m ? (
        <>
          <div className="mission-secret" style={{ '--c': getLevel(m.level).color }}>
            <div className="card-head">
              <span className="badge">Mission {idx + 1} von {list.length}</span>
              <Flames level={m.level} size={14} />
            </div>
            <p className="card-text">{fillName(m.text, players[otherIndex(who)])}</p>
            <span className={'tag ' + m.status}>{STATUS[m.status]}</span>
          </div>
          <div className="btn-row">
            <button className="btn secondary" disabled={idx === 0} onClick={() => setI(idx - 1)}>Zurück</button>
            <button className="btn secondary" disabled={idx >= list.length - 1} onClick={() => setI(idx + 1)}>Weiter</button>
          </div>
          <button className={'btn block ' + (m.status === 'done' ? 'secondary' : 'primary')} onClick={() => actions.missionStatus(who, idx, m.status === 'done' ? 'open' : 'done')}>
            {m.status === 'done' ? 'Doch noch nicht geschafft' : 'Geschafft ✓'}
          </button>
          <div className="btn-row">
            <button
              className="btn ghost"
              disabled={m.status === 'skipped'}
              onClick={() => { actions.missionDo((g, pool, lv) => skipMission(g, who, idx, pool, lv)); setI(list.length) }}
            >
              Überspringen
            </button>
            <button className="btn ghost" onClick={() => { draw(); setI(pending) }}>Noch eine Mission</button>
          </div>
        </>
      ) : (
        <p>Keine Missionen mehr. Zieh eine neue.</p>
      )}
      <button className="btn primary block" onClick={onClose}>Verbergen und weitergeben</button>
    </Modal>
  )
}
