import { useEffect, useRef, useState } from 'react'
import { useStore } from '../../store.jsx'
import { BackBar } from './DeckGame.jsx'
import { isAgeConfirmed } from '../../logic/levels.js'
import { isAllowed } from '../../logic/tabu.js'
import { DEFAULT_FOREPLAY, TIME_RANGES, pickCard, pickSeconds, formatTime } from '../../logic/stellung.js'
import { sound, buzz } from '../feedback.js'

/** „Stellungswürfel“: würfelt eine eigene Karte und eine zufällige Zeit, optional mit Vorspiel. */
export default function Stellung({ onBack, onCustom }) {
  const { state } = useStore()
  const { custom, age, tabu, stopTick, players } = state
  const head = <BackBar onBack={onBack} title="Stellungen" icon="🎲" />
  const positions = custom.filter((c) => c.type === 'stellung' && isAllowed(c.text, tabu))
  const ownFore = custom.filter((c) => c.type === 'vorspiel' && isAllowed(c.text, tabu))
  const fore = ownFore.length ? ownFore : DEFAULT_FOREPLAY

  const [range, setRange] = useState('mittel')
  const [withFore, setWithFore] = useState(true)
  const [used, setUsed] = useState({ pos: [], fore: [] })
  const [round, setRound] = useState(null) // { part: 'fore'|'pos', fore, pos, secF, secP }
  const [rolling, setRolling] = useState(false)
  const [left, setLeft] = useState(0)
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const timers = useRef([])

  const clear = () => { timers.current.forEach(clearInterval); timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => { clear(); setRolling(false); setRunning(false); setRound(null); setDone(false); setShowHelp(false) }, [stopTick])
  useEffect(() => clear, [])

  useEffect(() => {
    if (!running) return undefined
    const iv = setInterval(() => setLeft((l) => l - 1), 1000)
    return () => clearInterval(iv)
  }, [running])
  useEffect(() => {
    if (running && left <= 0) { setRunning(false); setDone(true); sound.done(); buzz([40, 60, 40]) }
  }, [left, running])

  if (!isAgeConfirmed(age)) {
    return (
      <div className="game">{head}
        <div className="panel center"><h2 className="display">Erst ab 18</h2>
          <p className="muted">Dieses Spiel gibt es nur, wenn ihr beide auf der Startseite bestätigt habt, 18 oder älter zu sein.</p></div>
      </div>
    )
  }
  if (positions.length === 0) {
    return (
      <div className="game">{head}
        <div className="panel center"><h2 className="display">Noch keine Karten</h2>
          <p className="muted">Hier gibt es keine fertigen Stellungen. Legt sie selbst an: Unter „Eigene Karten“ die Art „Stellung“ wählen, Text schreiben und gern ein Foto dazu. Optional gibt es die Art „Vorspiel“ für eigene Vorspiel-Karten.</p></div>
        <div className="actions"><button className="btn primary block big" onClick={onCustom}>Karte anlegen</button></div>
      </div>
    )
  }

  const startTimer = (sec) => { setLeft(sec); setDone(false); setRunning(false) }
  const roll = () => {
    clear(); setRolling(true); setRound(null); setShowHelp(false); setDone(false); setRunning(false)
    timers.current.push(setTimeout(() => {
      const p = pickCard(positions, used.pos)
      const f = withFore ? pickCard(fore, used.fore) : { card: null, used: used.fore }
      const rg = TIME_RANGES.find((r) => r.id === range)
      const secP = pickSeconds(rg)
      const secF = f.card ? pickSeconds({ min: 2, max: 5 }) : 0
      setUsed({ pos: p.used, fore: f.used })
      setRound({ part: f.card ? 'fore' : 'pos', fore: f.card, pos: p.card, secF, secP })
      startTimer(f.card ? secF : secP)
      setRolling(false); sound.flip(); buzz(12)
    }, 1100))
  }
  const toPos = () => { setShowHelp(false); setRound((r) => ({ ...r, part: 'pos' })); startTimer(round.secP) }
  const card = round ? (round.part === 'fore' ? round.fore : round.pos) : null
  const total = round ? (round.part === 'fore' ? round.secF : round.secP) : 0

  return (
    <div className="game">
      {head}
      {!round && !rolling && (
        <div className="panel intro">
          <p>Würfelt eine eurer Karten und eine zufällige Zeit. Ihr habt {positions.length} Karte{positions.length === 1 ? '' : 'n'}. Wer nicht mag, sagt Stopp.</p>
          <div className="field"><span>Zeit für die Stellung</span>
            <div className="segmented">{TIME_RANGES.map((r) => <button key={r.id} className={range === r.id ? 'on' : ''} onClick={() => setRange(r.id)}>{r.label}</button>)}</div></div>
          <label className="check"><input type="checkbox" checked={withFore} onChange={(e) => setWithFore(e.target.checked)} /> Erst Vorspiel würfeln{ownFore.length ? '' : ' (zärtliche Standardkarten)'}</label>
        </div>
      )}
      {rolling && <div className="panel center"><div className="dice-roll" aria-live="polite">🎲 🎲</div><p className="muted">Es wird gewürfelt …</p></div>}
      {round && card && (
        <article className="dcard t-wirspiel">
          <div className="card-head"><span className="badge">{round.part === 'fore' ? 'Vorspiel' : 'Stellung'}</span></div>
          <p className="dcard-by">{players[0]} und {players[1]}</p>
          {card.img && <img className="dcard-img" src={card.img} alt="Foto zur Karte" />}
          <p className="card-text">{card.text}</p>
          {showHelp && <div className="help-box" role="note"><strong>Erklärung</strong><p>{card.help || 'Zu dieser Karte gibt es noch keine Erklärung. Ihr könnt sie unter „Eigene Karten“ ergänzen.'}</p></div>}
          <div className="timer-big" role="timer" aria-live="off">{done ? 'Zeit um' : formatTime(left)}</div>
          <progress className="timer-bar" max={total} value={Math.max(0, total - left)} />
        </article>
      )}
      <div className="actions">
        {round && <button className="btn ghost block" aria-expanded={showHelp} onClick={() => setShowHelp((h) => !h)}>{showHelp ? 'Erklärung ausblenden' : 'Erklärung'}</button>}
        {round && !done && <button className="btn secondary block" onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : left < total ? 'Weiter' : 'Zeit starten'}</button>}
        {round && round.part === 'fore' && <button className="btn primary block big" onClick={toPos}>Weiter zur Stellung</button>}
        {round && round.part === 'pos' && <button className="btn primary block big" onClick={roll}>Neu würfeln</button>}
        {!round && !rolling && <button className="btn primary block big" onClick={roll}>Würfeln</button>}
      </div>
    </div>
  )
}
