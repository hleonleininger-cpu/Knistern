import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../../store.jsx'
import DeckGame, { BackBar } from './DeckGame.jsx'
import Mission from './Mission.jsx'
import { MODES, NEAR_MODES } from '../modes.js'
import HeatBar from '../components/HeatBar.jsx'
import TurnBar from '../components/TurnBar.jsx'
import FlipCard from '../components/FlipCard.jsx'
import { isAllowed } from '../../logic/tabu.js'
import { otherIndex } from '../../logic/players.js'
import dice from '../../data/dice.json'
import { sound, buzz, prefersReducedMotion } from '../feedback.js'

const CLASSIC = {
  wer: { title: 'Wer würde eher', icon: '👉', short: 'Zeigt auf eine Person' },
  noch: { title: 'Ich habe noch nie', icon: '🙊', short: 'Wer hat es schon getan?' },
  wuerfel: { title: 'Date-Würfel', icon: '🎲', short: 'Ort, Stimmung, Aufgabe' },
}
const HUB = ['flirt', 'romantic', 'bold', 'runde', 'dirty', 'mission', 'chemie', 'poker', 'mix', 'wer', 'noch', 'wuerfel']

export default function Games() {
  const { state } = useStore()
  const [game, setGame] = useState(null)
  const back = () => setGame(null)

  if (game === 'dirty' || game === 'chemie' || game === 'poker' || game === 'mix' || NEAR_MODES.includes(game)) return <DeckGame mode={game} onBack={back} />
  if (game === 'mission') return <Mission onBack={back} />

  if (game) {
    const c = CLASSIC[game]
    return (
      <div className="screen-body">
        <BackBar onBack={back} title={c.title} icon={c.icon} />
        <HeatBar />
        {game === 'wer' && <Wer />}
        {game === 'noch' && <Noch />}
        {game === 'wuerfel' && <Dice />}
      </div>
    )
  }

  const running = (id) => {
    const g = state.session.games[id]
    return Boolean(g && g.started && !g.ended)
  }
  return (
    <div className="screen-body">
      <h1 className="display h1">Spiele</h1>
      <p className="muted">Wählt, worauf ihr heute Lust habt. Die Stufe stellt ihr im Spiel ein.</p>
      <div className="hub">
        {HUB.map((id) => {
          const m = MODES[id] ?? CLASSIC[id]
          return (
            <button key={id} className={'tile-game' + (NEAR_MODES.includes(id) ? ' tg-near' : '')} onClick={() => setGame(id)}>
              <span className="tg-icon" aria-hidden="true">{m.icon}</span>
              <span className="tg-title">{m.title}</span>
              <span className="tg-short">{m.short}</span>
              {running(id) && <span className="tg-live">Läuft</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Score({ players, score, unit }) {
  return (
    <div className="score" aria-label={`Spielstand: ${players[0]} ${score[0]}, ${players[1]} ${score[1]}`}>
      <span><b>{score[0]}</b> {players[0]}</span>
      <span className="score-unit">{unit}</span>
      <span>{players[1]} <b>{score[1]}</b></span>
    </div>
  )
}

function Wer() {
  const { state, actions } = useStore()
  const { players, session, sip } = state
  const g = session.wer
  const info = actions.poolInfo('wer')

  const answer = (who) => {
    const score = [...g.score]
    if (who !== null) {
      score[who] += 1
      if (sip) {
        actions.sip(1)
        actions.toast(`${players[who]} trinkt einen Schluck 🥤`)
      }
    }
    actions.dispatch({ type: 'PATCH_GAME', game: 'wer', patch: { score, card: null } })
    actions.dispatch({ type: 'PLAY_COUNT', game: 'wer', level: state.level, now: Date.now() })
    sound.done()
    buzz(15)
    actions.draw('wer', 'wer')
  }

  return (
    <>
      <Score players={players} score={g.score} unit="Treffer" />
      <div className="stage">
        <FlipCard card={g.card} badge="Wer würde eher" text={g.card ? g.card.text : ''}>
          {g.card && <p className="card-foot">Zählt bis drei und zeigt gleichzeitig auf eine Person.</p>}
        </FlipCard>
        {!g.card && <p className="muted center small">{info.total} Fragen in dieser Stufe.</p>}
      </div>
      <div className="actions">
        {!g.card ? (
          <button className="btn primary block big" onClick={() => actions.draw('wer', 'wer')}>Erste Frage</button>
        ) : (
          <>
            <p className="center muted small">Auf wen haben die meisten gezeigt?</p>
            <div className="btn-row">
              <button className="btn secondary" onClick={() => answer(0)}>{players[0]}</button>
              <button className="btn secondary" onClick={() => answer(1)}>{players[1]}</button>
            </div>
            <button className="btn ghost block" onClick={() => answer(null)}>Unentschieden, nächste Frage</button>
          </>
        )}
        {(g.score[0] > 0 || g.score[1] > 0) && (
          <button className="link" onClick={() => actions.dispatch({ type: 'PATCH_GAME', game: 'wer', patch: { score: [0, 0] } })}>Spielstand zurücksetzen</button>
        )}
      </div>
    </>
  )
}

function Noch() {
  const { state, actions } = useStore()
  const { players, session, sip } = state
  const g = session.noch
  const info = actions.poolInfo('noch')

  const answer = (who) => {
    // who: array von Indizes, die es getan haben
    const score = [...g.score]
    who.forEach((i) => (score[i] += 1))
    if (sip && who.length) {
      actions.sip(who.length)
      actions.toast(`${who.map((i) => players[i]).join(' und ')}: ein Schluck 🥤`)
    }
    actions.dispatch({ type: 'PATCH_GAME', game: 'noch', patch: { score, card: null } })
    actions.dispatch({ type: 'PLAY_COUNT', game: 'noch', level: state.level, now: Date.now() })
    sound.done()
    buzz(15)
    actions.draw('noch', 'noch')
  }

  return (
    <>
      <Score players={players} score={g.score} unit="schon getan" />
      <div className="stage">
        <FlipCard card={g.card} badge="Ich habe noch nie" text={g.card ? g.card.text : ''}>
          {g.card && <p className="card-foot">Wer es doch schon getan hat, gibt es ehrlich zu.</p>}
        </FlipCard>
        {!g.card && <p className="muted center small">{info.total} Aussagen in dieser Stufe.</p>}
      </div>
      <div className="actions">
        {!g.card ? (
          <button className="btn primary block big" onClick={() => actions.draw('noch', 'noch')}>Erste Aussage</button>
        ) : (
          <>
            <p className="center muted small">Wer hat es schon getan?</p>
            <div className="btn-grid">
              <button className="btn secondary" onClick={() => answer([0])}>Nur {players[0]}</button>
              <button className="btn secondary" onClick={() => answer([1])}>Nur {players[1]}</button>
              <button className="btn secondary" onClick={() => answer([0, 1])}>Beide</button>
              <button className="btn secondary" onClick={() => answer([])}>Keiner</button>
            </div>
          </>
        )}
        {(g.score[0] > 0 || g.score[1] > 0) && (
          <button className="link" onClick={() => actions.dispatch({ type: 'PATCH_GAME', game: 'noch', patch: { score: [0, 0] } })}>Spielstand zurücksetzen</button>
        )}
      </div>
    </>
  )
}

const DICE = [
  { id: 'ort', title: 'Ort' },
  { id: 'stimmung', title: 'Stimmung' },
  { id: 'aufgabe', title: 'Aufgabe' },
]

function Dice() {
  const { state, actions } = useStore()
  const { players, session, level, tabu, sip, stopTick } = state
  const g = session.dice
  const faces = useMemo(() => {
    const f = (list) => list.map(([icon, label, text], i) => ({ id: i, icon, label, text })).filter((x) => isAllowed(x.text + x.label, tabu))
    return { ort: f(dice.ort), stimmung: f(dice.stimmung), aufgabe: f(dice.aufgabe[level]) }
  }, [level, tabu])
  const playable = DICE.every((d) => faces[d.id].length > 0)
  const result = g.result && g.level === level ? g.result : null
  const [rolling, setRolling] = useState(false)
  const [shown, setShown] = useState({})
  const timers = useRef([])

  const clear = () => {
    timers.current.forEach(clearInterval)
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  useEffect(() => { clear(); setRolling(false) }, [stopTick, level])
  useEffect(() => clear, [])

  const roll = (swap = false) => {
    if (!playable || rolling) return
    if (swap && sip) {
      actions.sip(1)
      actions.toast(`Neu würfeln kostet einen Schluck für ${players[session.turn]} 🥤`)
    }
    const next = {}
    for (const d of DICE) next[d.id] = Math.floor(Math.random() * faces[d.id].length)
    setRolling(true)
    sound.flip()
    buzz([20, 30, 20])
    const reduced = prefersReducedMotion()
    const finish = () => {
      clear()
      actions.dispatch({ type: 'PATCH_GAME', game: 'dice', patch: { result: next, level } })
      setRolling(false)
      sound.win()
      buzz([20, 40, 60])
    }
    if (reduced) return finish()
    const iv = setInterval(() => {
      const s = {}
      for (const d of DICE) s[d.id] = Math.floor(Math.random() * faces[d.id].length)
      setShown(s)
      sound.tick()
      buzz(5)
    }, 110)
    timers.current.push(iv)
    timers.current.push(setTimeout(finish, 1300))
  }

  const face = (id) => {
    const idx = rolling ? shown[id] : result?.[id]
    return idx === undefined || idx === null ? null : faces[id][idx]
  }
  const other = players[otherIndex(session.turn)]

  return (
    <>
      <TurnBar />
      {!playable ? (
        <div className="notice warn">Mit euren Tabus fehlen Würfelseiten. Lockert die Tabu-Liste unter Mehr.</div>
      ) : (
        <div className="dice-row">
          {DICE.map((d) => {
            const f = face(d.id)
            return (
              <div key={d.id} className={'die' + (rolling ? ' rolling' : '')}>
                <span className="die-title">{d.title}</span>
                <span className="die-face">
                  <span className="die-icon">{f ? f.icon : '🎲'}</span>
                  <span className="die-label">{f ? f.label : '?'}</span>
                </span>
              </div>
            )
          })}
        </div>
      )}
      {result && !rolling && (
        <div className="result" aria-live="polite">
          <p className="result-text">
            {players[session.turn]}, plant für {other} einen Moment: {faces.stimmung[result.stimmung].text}, {faces.ort[result.ort].text}.
          </p>
          <p className="result-text task">{faces.aufgabe[result.aufgabe].text}</p>
          <p className="muted small">Freiwillig. Neu würfeln oder Stopp ist immer okay.</p>
        </div>
      )}
      <div className="actions">
        {!result ? (
          <button className="btn primary block big" disabled={!playable || rolling} onClick={() => roll(false)}>
            {rolling ? 'Würfelt …' : 'Würfeln'}
          </button>
        ) : (
          <>
            <button className="btn primary block" disabled={rolling} onClick={() => actions.done('wuerfel')}>Erledigt, weiter</button>
            <button className="btn secondary block" disabled={rolling} onClick={() => roll(true)}>Neu würfeln{sip ? ' (1 Schluck 🥤)' : ''}</button>
          </>
        )}
      </div>
    </>
  )
}
