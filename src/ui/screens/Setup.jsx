import { useState } from 'react'
import { useStore } from '../../store.jsx'
import { TABU_THEMES, toggleTabuTheme } from '../../logic/tabu.js'
import { Chip, Section } from '../components/common.jsx'

export default function Setup() {
  const { state, actions } = useStore()
  const [a, setA] = useState(state.players[0])
  const [b, setB] = useState(state.players[1])
  const [tabu, setTabu] = useState(state.tabu)
  const ready = a.trim() && b.trim()

  const start = (e) => {
    e.preventDefault()
    if (!ready) return
    actions.dispatch({ type: 'SETUP', players: [a, b], tabu, firstTurn: Math.random() < 0.5 ? 0 : 1 })
  }

  return (
    <form className="setup" onSubmit={start}>
      <header className="hero">
        <img src="/icon.svg" alt="" width="88" height="88" className="hero-icon" />
        <h1 className="display">Knisterabend</h1>
        <p className="lead">Ein Spieleabend für zwei. Mit Humor, Flirten und dem, was dazwischen knistert.</p>
      </header>

      <Section title="Wer spielt?">
        <label className="field">
          <span>Name von Person 1</span>
          <input value={a} onChange={(e) => setA(e.target.value)} maxLength={20} autoComplete="off" enterKeyHint="next" placeholder="z. B. Mia" />
        </label>
        <label className="field">
          <span>Name von Person 2</span>
          <input value={b} onChange={(e) => setB(e.target.value)} maxLength={20} autoComplete="off" enterKeyHint="done" placeholder="z. B. Jonas" />
        </label>
      </Section>

      <Section title="Tabus vorab" hint="Was nie vorkommen soll. Tippt an, was ihr ausschließen wollt. Weitere Wörter könnt ihr später unter Mehr ergänzen.">
        <div className="chips">
          {TABU_THEMES.map((t) => (
            <Chip key={t.id} on={tabu.themes.includes(t.id)} onClick={() => setTabu(toggleTabuTheme(tabu, t.id))}>
              {t.label}
            </Chip>
          ))}
        </div>
      </Section>

      <div className="notice">
        <strong>Kurz und wichtig</strong>
        <ul>
          <li>Alles ist freiwillig. Jede Karte darf getauscht oder abgelehnt werden.</li>
          <li>Der Stopp-Knopf unten in der Mitte beendet jede Karte sofort.</li>
          <li>Knistern und Extrem sind erst ab 18 und müssen von beiden bestätigt werden.</li>
          <li>Alles bleibt auf diesem Gerät. Es gibt kein Konto und keinen Server.</li>
        </ul>
      </div>

      <button className="btn primary block big" type="submit" disabled={!ready}>Los geht’s</button>
    </form>
  )
}
