import { useStore } from '../../store.jsx'
import { BackBar } from './DeckGame.jsx'
import HeatBar from '../components/HeatBar.jsx'
import Flames from '../components/Flames.jsx'
import { allWishes, wishById, wishItems } from '../../logic/wunsch.js'
import { getLevel } from '../../logic/levels.js'

/** „Nur wir“: getrennt und heimlich Ja, Vielleicht oder Nein, am Ende nur die Treffer. */
export default function Wunsch({ onBack, onPlay, onCustom }) {
  const { state, actions } = useStore()
  const { players } = state
  const g = state.session.games.wir
  const all = allWishes(state.custom)
  const head = <BackBar onBack={onBack} title="Nur wir" icon="💞" />

  // ---- Start ----
  if (!g || !g.started) {
    const count = wishItems(state.level, state.age, state.tabu, state.custom).length
    return (
      <div className="game">
        {head}
        <HeatBar />
        <div className="panel intro">
          <p>Ihr bewertet nacheinander und heimlich Ideen für mehr Nähe. Danach seht ihr nur die, bei denen keiner Nein gesagt hat.</p>
          <ul className="plain muted small">
            <li>Ja, Vielleicht oder Nein, ohne Begründung</li>
            <li>Die Einzelantworten werden danach gelöscht</li>
            <li>Nichts davon muss heute passieren</li>
          </ul>
          <p className="muted small">{count} Ideen bis zur gewählten Stufe, eigene eingeschlossen</p>
          <button className="link" onClick={onCustom}>Eigene Ideen hinzufügen</button>
        </div>
        <div className="actions">
          <button className="btn primary block big" disabled={count < 3} onClick={() => actions.wirStart()}>Starten</button>
        </div>
      </div>
    )
  }

  // ---- Handy weitergeben ----
  if (g.phase === 'handover') {
    return (
      <div className="game">
        {head}
        <div className="panel center">
          <h2 className="display">Handy weitergeben</h2>
          <p className="muted">{players[0]} ist fertig. Jetzt ist {players[1]} dran. {players[0]}, bitte nicht mitschauen.</p>
        </div>
        <div className="actions">
          <button className="btn primary block big" onClick={() => actions.wirContinue()}>Ich bin {players[1]}, weiter</button>
        </div>
      </div>
    )
  }

  // ---- Ergebnis ----
  if (g.phase === 'result') {
    const strong = g.matches.filter((m) => m.both)
    const soft = g.matches.filter((m) => !m.both)
    return (
      <div className="game">
        {head}
        <div className="panel center">
          <h2 className="display">{g.matches.length === 0 ? 'Keine Treffer' : `${g.matches.length} Treffer`}</h2>
          <p className="muted">
            {g.matches.length === 0
              ? 'Diesmal gab es keine Idee, bei der ihr beide offen wart. Das ist völlig in Ordnung.'
              : `${strong.length} mal Ja von beiden, ${soft.length} mal mit „Vielleicht“. Alles andere bleibt geheim.`}
          </p>
        </div>
        {g.matches.length > 0 && (
          <ol className="overview wish-matches">
            {[...strong, ...soft].map((m) => {
              const w = wishById(m.id, all)
              if (!w) return null
              return (
                <li key={m.id}>
                  <div className="ov-row wish-row">
                    <span className="ov-text">{w.text}</span>
                    <span className="ov-tags">
                      <Flames level={w.level} size={11} />
                      <span className="tag">{m.both ? 'Beide Ja' : 'Vielleicht'}</span>
                    </span>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
        <div className="actions">
          {g.matches.length > 0 && <button className="btn primary block big" onClick={onPlay}>Mit den Treffern spielen</button>}
          <button className="btn secondary block" onClick={() => { actions.dispatch({ type: 'GAME_RESET', mode: 'wir' }); actions.dispatch({ type: 'GAME_RESET', mode: 'wirspiel' }) }}>Neu bewerten</button>
        </div>
      </div>
    )
  }

  // ---- Bewerten ----
  const id = g.items[g.i]
  const w = all.find((x) => x.id === id)
  const me = players[g.who]
  const other = players[1 - g.who]
  const lv = getLevel(w.level)
  return (
    <div className="game">
      {head}
      <div className="wish-who">
        <b>{me}</b>
        <span>{other}, bitte wegschauen</span>
      </div>
      <div className="stage">
        <div className="deck" style={{ '--c': lv.color }}>
          <div className="deck-layer l2" aria-hidden="true" />
          <div className="deck-layer l1" aria-hidden="true" />
          <article key={id + g.who} className="dcard enter-next t-wirspiel">
            <div className="card-head">
              <span className="badge">Idee {g.i + 1} von {g.items.length}</span>
              <Flames level={w.level} size={14} />
            </div>
            <p className="card-text">{w.text}</p>
            <p className="card-foot">Ehrlich antworten. Nein ist immer okay und bleibt geheim.</p>
          </article>
        </div>
        <div className="wish-progress" aria-hidden="true"><i style={{ width: `${(g.i / g.items.length) * 100}%` }} /></div>
      </div>
      <div className="actions">
        <button className="btn ans-ja block" onClick={() => actions.wirAnswer('ja')}>Ja</button>
        <div className="btn-row">
          <button className="btn ans-maybe" onClick={() => actions.wirAnswer('vielleicht')}>Vielleicht</button>
          <button className="btn ans-no" onClick={() => actions.wirAnswer('nein')}>Nein</button>
        </div>
        <div className="link-row">
          <button className="link" disabled={g.i === 0} onClick={() => actions.wirBack()}>Antwort davor ändern</button>
        </div>
      </div>
    </div>
  )
}
