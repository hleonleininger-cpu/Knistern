import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../../store.jsx'
import DeckGame, { BackBar } from './DeckGame.jsx'
import Mission from './Mission.jsx'
import { NEAR_MODES } from '../modes.js'
import HeatBar from '../components/HeatBar.jsx'
import Flames from '../components/Flames.jsx'
import Modal from '../components/Modal.jsx'
import TileArt from '../art.jsx'
import { IconMenu } from '../icons.jsx'
import { getLevel } from '../../logic/levels.js'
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

// Kacheln der Startseite. `tab` öffnet einen Bereich der Tab-Leiste, `game` ein Spiel.
const TILES = [
  { id: 'karten', title: 'Wahrheit oder Pflicht', tab: 'karten', a: '#5b8cff', b: '#ff3d9a' },
  { id: 'slots', title: 'Knister-Slots', tab: 'slots', a: '#f0c26a', b: '#e0457b' },
  { id: 'flirt', title: 'Flirty', game: 'flirt', a: '#ff9a76', b: '#ff3d7f' },
  { id: 'romantic', title: 'Romantic', game: 'romantic', a: '#f0c26a', b: '#b8446a' },
  { id: 'bold', title: 'Bold', game: 'bold', a: '#a58cf0', b: '#4b2a99' },
  { id: 'runde', title: 'Nähe-Runde', game: 'runde', a: '#ff4d6d', b: '#8e1c40' },
  { id: 'dirty', title: 'Dirty Mind', game: 'dirty', a: '#ff5c8a', b: '#8a2fb5' },
  { id: 'mission', title: 'Secret Mission', game: 'mission', a: '#5ec8c0', b: '#2a5ea8' },
  { id: 'chemie', title: 'Chemistry Test', game: 'chemie', a: '#5b8cff', b: '#a14bff' },
  { id: 'poker', title: 'Poker Face', game: 'poker', a: '#3ecf9a', b: '#1d6b66' },
  { id: 'mix', title: 'Mix', game: 'mix', a: '#ffb347', b: '#ff4d6d' },
  { id: 'wer', title: 'Wer würde eher', game: 'wer', a: '#ff8fb3', b: '#a15bff' },
  { id: 'noch', title: 'Ich habe noch nie', game: 'noch', a: '#ffd166', b: '#ff6b6b' },
  { id: 'wuerfel', title: 'Date-Würfel', game: 'wuerfel', a: '#a56bff', b: '#ff4d6d' },
  { id: 'eigene', title: 'Eigene Karten', tab: 'eigene', a: '#b8e08a', b: '#3fa59a', wide: true },
]

export default function Games({ go }) {
  const { state } = useStore()
  const [game, setGame] = useState(null)
  const [heat, setHeat] = useState(false)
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
  const lv = getLevel(state.level)
  return (
    <div className="screen-body home">
      <header className="home-bar">
        <button className="round-btn" onClick={() => go('mehr')} aria-label="Menü: Einstellungen, Tabus, Statistik">
          <IconMenu />
        </button>
        <button className="heat-pill" style={{ '--heat': lv.color }} onClick={() => setHeat(true)} aria-label={`Stufe ${lv.name}. Tippen zum Ändern`}>
          <Flames level={state.level} size={15} />
          <span>{lv.name}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      </header>
      <h1 className="sr-only">Knisterabend: Spiele</h1>
      <div className="home-grid">
        {TILES.map((t) => (
          <button
            key={t.id}
            className={'home-tile' + (t.wide ? ' wide' : '')}
            style={{ '--a': t.a, '--b': t.b }}
            onClick={() => (t.tab ? go(t.tab) : setGame(t.game))}
          >
            <span className="ht-title">{t.title}</span>
            <TileArt name={t.id} />
            {t.game && running(t.game) && <span className="tg-live">Läuft</span>}
          </button>
        ))}
      </div>
      {heat && (
        <Modal title="Wie heiß soll es sein?" onClose={() => setHeat(false)}>
          <HeatBar />
          <button className="btn primary block" onClick={() => setHeat(false)}>Fertig</button>
        </Modal>
      )}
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
