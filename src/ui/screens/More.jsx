import { useState } from 'react'
import { useStore } from '../../store.jsx'
import { Chip, Section, Segmented, Switch } from '../components/common.jsx'
import Flames from '../components/Flames.jsx'
import Modal from '../components/Modal.jsx'
import { TABU_THEMES, toggleTabuTheme, addTabuWord, removeTabuWord } from '../../logic/tabu.js'
import { LEVELS, getLevel } from '../../logic/levels.js'
import { favoriteLevel } from '../../logic/stats.js'
import { builtinCount } from '../../logic/deck.js'
import { IconClose } from '../icons.jsx'

export default function More() {
  const [tab, setTab] = useState('settings')
  return (
    <div className="screen-body">
      <h1 className="display h1">Mehr</h1>
      <Segmented
        label="Bereich"
        value={tab}
        onChange={setTab}
        options={[
          { id: 'settings', label: 'Einstellungen' },
          { id: 'tabu', label: 'Tabus' },
          { id: 'stats', label: 'Statistik' },
          { id: 'info', label: 'Info' },
        ]}
      />
      {tab === 'settings' && <Settings />}
      {tab === 'tabu' && <Tabu />}
      {tab === 'stats' && <Stats />}
      {tab === 'info' && <Info />}
    </div>
  )
}

const SIZES = [
  { v: 0.9, label: 'Klein' },
  { v: 1, label: 'Normal' },
  { v: 1.15, label: 'Groß' },
  { v: 1.3, label: 'Sehr groß' },
]

function Settings() {
  const { state, actions } = useStore()
  const { settings, players, age, sip } = state
  const [a, setA] = useState(players[0])
  const [b, setB] = useState(players[1])
  const [sipAsk, setSipAsk] = useState(false)
  const [wipe, setWipe] = useState(false)
  const set = (key, value) => actions.dispatch({ type: 'SET_SETTING', key, value })

  return (
    <>
      <Section title="Namen">
        <div className="field-row">
          <label className="field"><span>Person 1</span><input value={a} maxLength={20} onChange={(e) => setA(e.target.value)} /></label>
          <label className="field"><span>Person 2</span><input value={b} maxLength={20} onChange={(e) => setB(e.target.value)} /></label>
        </div>
        <button className="btn secondary block" disabled={!a.trim() || !b.trim() || (a === players[0] && b === players[1])} onClick={() => { actions.dispatch({ type: 'SET_PLAYERS', players: [a, b] }); actions.toast('Namen gespeichert.') }}>Namen speichern</button>
      </Section>

      <Section title="Töne und Haptik">
        <Switch label="Töne" hint="Klacken, Chimes und Klänge" checked={settings.sound} onChange={(v) => set('sound', v)} />
        <Switch label="Vibration" hint="Haptik bei Walzen und Würfeln (nicht jedes Gerät kann das)" checked={settings.vibrate} onChange={(v) => set('vibrate', v)} />
      </Section>

      <Section title="Schriftgröße">
        <div className="btn-grid" role="radiogroup" aria-label="Schriftgröße">
          {SIZES.map((s) => (
            <button key={s.v} role="radio" aria-checked={settings.fontScale === s.v} className={'btn secondary' + (settings.fontScale === s.v ? ' on' : '')} onClick={() => set('fontScale', s.v)}>{s.label}</button>
          ))}
        </div>
      </Section>

      <Section title="Schluck-Modus">
        <Switch
          label="Tauschen kostet einen Schluck"
          hint="Optional. Wer eine Karte tauscht, trinkt einen Schluck. Wasser, Saft oder Tee zählen genauso."
          checked={sip}
          onChange={(v) => (v ? setSipAsk(true) : actions.dispatch({ type: 'SET_SIP', value: false }))}
        />
        <p className="notice small">Alles ist freiwillig, niemand muss trinken. Spirituosen sind in Deutschland erst ab 18 erlaubt. Wer fährt, trinkt nichts. Wenn sich jemand unwohl fühlt: Schluck-Modus aus oder Stopp.</p>
      </Section>

      <Section title="Altersbestätigung für Knistern und Extrem">
        <Switch label={`${players[0]} ist 18 oder älter`} checked={age[0]} onChange={(v) => actions.dispatch({ type: 'CONFIRM_AGE', index: 0, value: v })} />
        <Switch label={`${players[1]} ist 18 oder älter`} checked={age[1]} onChange={(v) => actions.dispatch({ type: 'CONFIRM_AGE', index: 1, value: v })} />
        <p className="muted small">Beide müssen bestätigen, sonst bleiben die zwei heißesten Stufen gesperrt.</p>
      </Section>

      <Section title="Daten">
        <button className="btn ghost block" onClick={() => actions.dispatch({ type: 'NEW_ROUND' })}>Alle Stapel neu mischen</button>
        <button className="btn danger block" onClick={() => setWipe(true)}>Alles zurücksetzen</button>
      </Section>

      {sipAsk && (
        <Modal title="Schluck-Modus einschalten?" onClose={() => setSipAsk(false)}>
          <p>Wer eine Karte tauscht, nimmt einen Schluck. Das ist ein Spiel, kein Zwang.</p>
          <ul className="plain">
            <li>Alkoholfrei geht genauso gut.</li>
            <li>Spirituosen gibt es erst ab 18.</li>
            <li>Wer nicht trinken will, sagt es und tauscht ohne Schluck.</li>
          </ul>
          <button className="btn primary block" onClick={() => { actions.dispatch({ type: 'SET_SIP', value: true }); setSipAsk(false) }}>Verstanden, einschalten</button>
          <button className="btn ghost block" onClick={() => setSipAsk(false)}>Lieber nicht</button>
        </Modal>
      )}
      {wipe && (
        <Modal title="Alles zurücksetzen?" onClose={() => setWipe(false)}>
          <p>Namen, eigene Karten, Tabus, Statistik und Einstellungen werden gelöscht. Das lässt sich nicht rückgängig machen.</p>
          <button className="btn danger block" onClick={() => { actions.dispatch({ type: 'RESET_ALL' }); setWipe(false) }}>Ja, alles löschen</button>
          <button className="btn ghost block" onClick={() => setWipe(false)}>Abbrechen</button>
        </Modal>
      )}
    </>
  )
}

function Tabu() {
  const { state, actions } = useStore()
  const [word, setWord] = useState('')
  const set = (tabu) => actions.dispatch({ type: 'SET_TABU', tabu })
  const add = (e) => {
    e.preventDefault()
    if (!word.trim()) return
    set(addTabuWord(state.tabu, word))
    setWord('')
  }
  return (
    <>
      <p className="muted">Karten, die ein Tabu-Thema oder Wort enthalten, tauchen in keinem Spiel auf. Das gilt auch für eure eigenen Karten.</p>
      <Section title="Themen">
        <div className="chips">
          {TABU_THEMES.map((t) => (
            <Chip key={t.id} on={state.tabu.themes.includes(t.id)} onClick={() => set(toggleTabuTheme(state.tabu, t.id))}>{t.label}</Chip>
          ))}
        </div>
      </Section>
      <Section title="Eigene Wörter" hint="Jedes Wort, das im Kartentext vorkommt, sperrt die Karte. Teile eines Wortes reichen, z. B. „ex“ oder „chef“.">
        <form className="inline-form" onSubmit={add}>
          <input value={word} maxLength={30} onChange={(e) => setWord(e.target.value)} placeholder="Wort hinzufügen" aria-label="Neues Tabu-Wort" />
          <button className="btn secondary" type="submit" disabled={!word.trim()}>Hinzufügen</button>
        </form>
        <div className="chips">
          {state.tabu.words.length === 0 && <span className="muted small">Noch keine eigenen Wörter.</span>}
          {state.tabu.words.map((w) => (
            <span key={w} className="chip on word">
              {w}
              <button className="chip-x" aria-label={`${w} entfernen`} onClick={() => set(removeTabuWord(state.tabu, w))}><IconClose width={14} height={14} /></button>
            </span>
          ))}
        </div>
      </Section>
    </>
  )
}

const GAME_LABELS = { karten: 'Wahrheit oder Pflicht', slots: 'Knister-Slots', dirty: 'Dirty Mind', mission: 'Secret Mission', chemie: 'Chemistry Test', poker: 'Poker Face', mix: 'Mix', flirt: 'Flirty', romantic: 'Romantic', bold: 'Bold', runde: 'Nähe-Runde', wir: 'Nur wir', wirspiel: 'Nur wir: Treffer', wer: 'Wer würde eher', noch: 'Ich habe noch nie', wuerfel: 'Date-Würfel' }

function Stats() {
  const { state, actions } = useStore()
  const st = state.stats
  const fav = favoriteLevel(st)
  const maxGame = Math.max(1, ...Object.values(st.byGame))
  return (
    <>
      <div className="tiles">
        <div className="tile"><b>{st.cardsPlayed}</b><span>Karten gespielt</span></div>
        <div className="tile"><b>{st.evenings}</b><span>Abende insgesamt</span></div>
        <div className="tile">
          {fav ? (<><b style={{ color: getLevel(fav).color }}>{getLevel(fav).name}</b><Flames level={fav} size={14} /></>) : <b>–</b>}
          <span>Lieblingsstufe</span>
        </div>
        <div className="tile"><b>{st.sips}</b><span>Schlucke</span></div>
      </div>
      <Section title="Nach Spiel">
        <ul className="bars">
          {Object.entries(GAME_LABELS).map(([id, label]) => (
            <li key={id}>
              <span>{label}</span>
              <span className="bar"><i style={{ width: `${((st.byGame[id] || 0) / maxGame) * 100}%` }} /></span>
              <b>{st.byGame[id] || 0}</b>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Nach Stufe">
        <ul className="bars">
          {LEVELS.map((l) => (
            <li key={l.id}>
              <span>{l.name}</span>
              <span className="bar"><i style={{ width: `${((st.byLevel[l.id] || 0) / Math.max(1, ...Object.values(st.byLevel))) * 100}%`, background: l.color }} /></span>
              <b>{st.byLevel[l.id] || 0}</b>
            </li>
          ))}
        </ul>
      </Section>
      <button className="link" onClick={() => actions.dispatch({ type: 'RESET_STATS' })}>Statistik zurücksetzen</button>
    </>
  )
}

function Info() {
  return (
    <>
      <Section title="So spielt ihr">
        <ul className="plain">
          <li><b>Karten:</b> Wahrheit, Pflicht oder Zufall. Jede Karte kommt pro Runde nur einmal.</li>
          <li><b>Slots:</b> Dreht drei Walzen, haltet eine oder zwei und dreht den Rest einmal neu. Ein Joker bedeutet: Ihr bestimmt selbst.</li>
          <li><b>Spiele:</b> Dirty Mind, Secret Mission, Chemistry Test, Poker Face, Mix, Wer würde eher, Ich habe noch nie und der Date-Würfel. In allen Kartenspielen gibt es Zurück, Überspringen, Pause und eine Übersicht.</li>
          <li><b>Stopp:</b> Der Knopf in der Mitte unten beendet in jeder Situation sofort die aktuelle Karte.</li>
        </ul>
      </Section>
      <Section title="Grenzen">
        <p>Alles bleibt sinnlich und andeutend. Es gibt keine expliziten Inhalte. Alles Körperliche ist freiwillig und darf jederzeit abgelehnt oder getauscht werden.</p>
      </Section>
      <Section title="Datenschutz">
        <p>Alle Daten liegen nur in diesem Browser (localStorage). Es gibt kein Konto, keinen Server und kein Tracking. Die App funktioniert offline.</p>
      </Section>
      <p className="muted small center">Knisterabend 1.0 · {builtinCount()} eingebaute Karten</p>
    </>
  )
}
