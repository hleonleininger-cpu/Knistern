import { useMemo, useRef, useState } from 'react'
import { useStore } from '../../store.jsx'
import { LEVELS, getLevel } from '../../logic/levels.js'
import { CARD_TYPES } from '../../logic/deck.js'
import { exportCards, parseCards, newCardId, normalizeText } from '../../logic/cardsIO.js'
import { Section, Segmented } from '../components/common.jsx'
import Flames from '../components/Flames.jsx'
import { IconPen, IconTrash } from '../icons.jsx'

const TYPES = Object.entries(CARD_TYPES).map(([id, t]) => ({ id, label: t.label }))

export default function Custom() {
  const { state, actions } = useStore()
  const [tab, setTab] = useState('cards')
  return (
    <div className="screen-body">
      <h1 className="display h1">Eigene Karten</h1>
      <Segmented label="Bereich" value={tab} onChange={setTab} options={[{ id: 'cards', label: 'Karten' }, { id: 'io', label: 'Export / Import' }]} />
      {tab === 'cards' ? <Editor state={state} actions={actions} /> : <IO state={state} actions={actions} />}
    </div>
  )
}

function Editor({ state, actions }) {
  const [text, setText] = useState('')
  const [type, setType] = useState('pflicht')
  const [level, setLevel] = useState('fun')
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState('alle')
  const [confirmDel, setConfirmDel] = useState(null)
  const area = useRef(null)

  const clean = normalizeText(text)
  const valid = clean.length >= 3 && clean.length <= 400

  const save = () => {
    if (!valid) return
    if (editing) {
      actions.dispatch({ type: 'CUSTOM_UPDATE', card: { id: editing, type, level, text: clean } })
      actions.toast('Karte gespeichert.')
    } else {
      actions.dispatch({ type: 'CUSTOM_ADD', card: { id: newCardId(), type, level, text: clean } })
      actions.toast('Karte hinzugefügt. Sie kommt ab sofort im Stapel vor.')
    }
    setText('')
    setEditing(null)
  }
  const edit = (c) => {
    setEditing(c.id)
    setText(c.text)
    setType(c.type)
    setLevel(c.level)
    area.current?.focus()
    area.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }
  const list = useMemo(() => state.custom.filter((c) => filter === 'alle' || c.type === filter), [state.custom, filter])

  return (
    <>
      <Section title={editing ? 'Karte bearbeiten' : 'Neue Karte'} hint="{x} steht für den Namen der anderen Person.">
        <label className="field">
          <span>Text</span>
          <textarea ref={area} rows={3} value={text} onChange={(e) => setText(e.target.value)} maxLength={400} placeholder="Gib {x} eine Minute lang eine Nackenmassage." />
        </label>
        <div className="field-row">
          <label className="field">
            <span>Art</span>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map((t) => (<option key={t.id} value={t.id}>{t.label}</option>))}
            </select>
          </label>
          <label className="field">
            <span>Stufe</span>
            <select value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((l) => (<option key={l.id} value={l.id}>{l.name}</option>))}
            </select>
          </label>
        </div>
        <div className="btn-row">
          <button className="btn primary" disabled={!valid} onClick={save}>{editing ? 'Speichern' : 'Hinzufügen'}</button>
          {editing && <button className="btn ghost" onClick={() => { setEditing(null); setText('') }}>Abbrechen</button>}
        </div>
      </Section>

      <Section title={`Deine Karten (${state.custom.length})`}>
        <div className="chips">
          {[{ id: 'alle', label: 'Alle' }, ...TYPES].map((t) => (
            <button key={t.id} className={'chip' + (filter === t.id ? ' on' : '')} aria-pressed={filter === t.id} onClick={() => setFilter(t.id)}>{t.label}</button>
          ))}
        </div>
        {list.length === 0 && <p className="muted">Noch nichts hier. Schreib oben eure erste eigene Karte.</p>}
        <ul className="card-list">
          {list.map((c) => (
            <li key={c.id} className="card-item" style={{ '--c': getLevel(c.level).color }}>
              <p>{c.text}</p>
              <div className="card-item-meta">
                <span className="tag">{CARD_TYPES[c.type]?.label}</span>
                <Flames level={c.level} size={12} />
                <span className="spacer" />
                <button className="icon-btn" onClick={() => edit(c)} aria-label="Bearbeiten"><IconPen /></button>
                {confirmDel === c.id ? (
                  <button className="btn danger small-btn" onClick={() => { actions.dispatch({ type: 'CUSTOM_DELETE', id: c.id }); setConfirmDel(null) }}>Wirklich löschen</button>
                ) : (
                  <button className="icon-btn" onClick={() => setConfirmDel(c.id)} aria-label="Löschen"><IconTrash /></button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}

function IO({ state, actions }) {
  const [imp, setImp] = useState('')
  const [msg, setMsg] = useState('')
  const out = exportCards(state.custom)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(out)
      setMsg('In die Zwischenablage kopiert.')
    } catch {
      setMsg('Kopieren hat nicht geklappt. Markiert den Text und kopiert ihn von Hand.')
    }
  }
  const share = async () => {
    try {
      await navigator.share({ title: 'Knisterabend-Karten', text: out })
    } catch {
      /* abgebrochen */
    }
  }
  const run = () => {
    const r = parseCards(imp, state.custom)
    if (r.cards.length) actions.dispatch({ type: 'CUSTOM_IMPORT', cards: r.cards })
    setMsg(`${r.cards.length} importiert, ${r.duplicates} schon vorhanden, ${r.invalid} Zeilen unlesbar.`)
    if (r.cards.length) setImp('')
  }

  return (
    <>
      <Section title="Exportieren" hint="Eine Karte pro Zeile: art|stufe|text. Speichert den Text als Backup oder schickt ihn weiter.">
        <textarea readOnly rows={7} value={out} aria-label="Exportierte Karten" onFocus={(e) => e.target.select()} />
        <div className="btn-row">
          <button className="btn secondary" onClick={copy}>Kopieren</button>
          {typeof navigator !== 'undefined' && navigator.share && <button className="btn secondary" onClick={share}>Teilen</button>}
        </div>
      </Section>
      <Section title="Importieren" hint="Fügt Karten im gleichen Format hinzu. Arten: wahrheit, pflicht, wer, noch. Stufen: normal, fun, flirty, knistern, extrem.">
        <textarea rows={6} value={imp} onChange={(e) => setImp(e.target.value)} placeholder={'pflicht|fun|Sing {x} ein Lied vor.'} aria-label="Karten einfügen" />
        <button className="btn primary block" disabled={!imp.trim()} onClick={run}>Importieren</button>
      </Section>
      {msg && <p className="notice" role="status">{msg}</p>}
    </>
  )
}
