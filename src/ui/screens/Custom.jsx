import { useMemo, useRef, useState } from 'react'
import { useStore } from '../../store.jsx'
import { LEVELS, getLevel } from '../../logic/levels.js'
import { MAX_PHOTOS, shrinkImage } from '../../logic/image.js'
import { CARD_TYPES } from '../../logic/deck.js'
import { exportCards, parseCards, newCardId, newCategoryId, normalizeText } from '../../logic/cardsIO.js'
import { Section, Segmented } from '../components/common.jsx'
import Flames from '../components/Flames.jsx'
import FavButton from '../components/FavButton.jsx'
import { IconPen, IconTrash } from '../icons.jsx'

const HELP_TYPES = ['stellung', 'vorspiel']
const TYPES = Object.entries(CARD_TYPES).map(([id, t]) => ({ id, label: t.label }))

export default function Custom() {
  const { state, actions } = useStore()
  const [tab, setTab] = useState('cards')
  return (
    <div className="screen-body">
      <h1 className="display h1">Eigene Karten</h1>
      <Segmented
        label="Bereich"
        value={tab}
        onChange={setTab}
        options={[
          { id: 'cards', label: 'Karten' },
          { id: 'cats', label: 'Kategorien' },
          { id: 'favs', label: 'Favoriten' },
          { id: 'io', label: 'Backup' },
        ]}
      />
      {tab === 'cards' && <Editor state={state} actions={actions} />}
      {tab === 'cats' && <Categories state={state} actions={actions} />}
      {tab === 'favs' && <Favorites state={state} actions={actions} />}
      {tab === 'io' && <IO state={state} actions={actions} />}
    </div>
  )
}

function Editor({ state, actions }) {
  const [text, setText] = useState('')
  const [type, setType] = useState('pflicht')
  const [level, setLevel] = useState('fun')
  const [cat, setCat] = useState('')
  const [img, setImg] = useState('')
  const [help, setHelp] = useState('')
  const fileRef = useRef(null)
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState('alle')
  const [catFilter, setCatFilter] = useState('alle')
  const [confirmDel, setConfirmDel] = useState(null)
  const area = useRef(null)

  const clean = normalizeText(text)
  const helpClean = HELP_TYPES.includes(type) ? normalizeText(help).slice(0, 600) : ''
  const valid = clean.length >= 3 && clean.length <= 400

  const save = () => {
    if (!valid) return
    const extra = { ...(cat ? { cat } : { cat: undefined }), img: img || undefined, help: helpClean || undefined }
    if (editing) {
      actions.dispatch({ type: 'CUSTOM_UPDATE', card: { id: editing, type, level, text: clean, ...extra } })
      actions.toast('Karte gespeichert.')
    } else {
      actions.dispatch({ type: 'CUSTOM_ADD', card: { id: newCardId(), type, level, text: clean, ...(cat ? { cat } : {}), ...(img ? { img } : {}), ...(helpClean ? { help: helpClean } : {}) } })
      actions.toast('Karte hinzugefügt. Sie kommt ab sofort im Stapel vor.')
    }
    setText('')
    setImg('')
    setHelp('')
    setEditing(null)
  }
  const pickPhoto = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (!img && state.custom.filter((c) => c.img).length >= MAX_PHOTOS) return actions.toast(`Maximal ${MAX_PHOTOS} Fotos. Entfernt erst bei einer anderen Karte eins.`, 'warn')
    try { setImg(await shrinkImage(f)) } catch (err) { actions.toast(err.message, 'warn') }
  }
  const edit = (c) => {
    setEditing(c.id)
    setText(c.text)
    setType(c.type)
    setLevel(c.level)
    setCat(c.cat ?? '')
    setImg(c.img ?? '')
    setHelp(c.help ?? '')
    area.current?.focus()
    area.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }
  const list = useMemo(
    () => state.custom.filter((c) => (filter === 'alle' || c.type === filter) && (catFilter === 'alle' || (catFilter === 'none' ? !c.cat : c.cat === catFilter))),
    [state.custom, filter, catFilter],
  )
  const catName = (id) => state.categories.find((c) => c.id === id)?.name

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
        <label className="field">
          <span>Kategorie (optional)</span>
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Keine</option>
            {state.categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
          </select>
        </label>
        {HELP_TYPES.includes(type) && (
          <label className="field">
            <span>Erklärung (optional)</span>
            <textarea rows={3} value={help} onChange={(e) => setHelp(e.target.value)} maxLength={600} placeholder="Falls man es nicht gleich versteht: wie es genau geht, worauf man achten soll." />
            <span className="muted small">Im Spiel gibt es dazu einen Knopf „Erklärung“.</span>
          </label>
        )}
        <div className="field">
          <span>Foto (optional)</span>
          {img && (
            <div className="photo-pick">
              <img src={img} alt="Gewähltes Foto" />
              <button className="btn ghost" onClick={() => setImg('')}>Foto entfernen</button>
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickPhoto} />
          <button className="btn secondary" onClick={() => fileRef.current?.click()}>{img ? 'Anderes Foto wählen' : 'Foto hinzufügen'}</button>
          <p className="muted small">Das Foto wird verkleinert und bleibt nur auf diesem Gerät. Es erscheint auf der Karte im Spiel und ist nicht im Export enthalten.</p>
        </div>
        {state.categories.length === 0 && <p className="muted small">Kategorien legt ihr im nächsten Reiter an. Damit könnt ihr im Spiel „Mix“ gezielt mischen.</p>}
        <div className="btn-row">
          <button className="btn primary" disabled={!valid} onClick={save}>{editing ? 'Speichern' : 'Hinzufügen'}</button>
          {editing && <button className="btn ghost" onClick={() => { setEditing(null); setText(''); setCat(''); setHelp(''); setImg('') }}>Abbrechen</button>}
        </div>
      </Section>

      <Section title={`Deine Karten (${state.custom.length})`}>
        <div className="chips">
          {[{ id: 'alle', label: 'Alle' }, ...TYPES].map((t) => (
            <button key={t.id} className={'chip' + (filter === t.id ? ' on' : '')} aria-pressed={filter === t.id} onClick={() => setFilter(t.id)}>{t.label}</button>
          ))}
        </div>
        {state.categories.length > 0 && (
          <div className="chips">
            {[{ id: 'alle', name: 'Alle Kategorien' }, ...state.categories, { id: 'none', name: 'Ohne Kategorie' }].map((c) => (
              <button key={c.id} className={'chip' + (catFilter === c.id ? ' on' : '')} aria-pressed={catFilter === c.id} onClick={() => setCatFilter(c.id)}>{c.name ?? c.label}</button>
            ))}
          </div>
        )}
        {list.length === 0 && <p className="muted">Noch nichts hier. Schreib oben eure erste eigene Karte.</p>}
        <ul className="card-list">
          {list.map((c) => (
            <li key={c.id} className="card-item" style={{ '--c': getLevel(c.level).color }}>
              {c.img && <img className="card-thumb" src={c.img} alt="" />}
              <p>{c.text}</p>
              <div className="card-item-meta">
                <span className="tag">{CARD_TYPES[c.type]?.label}</span>
                {c.cat && catName(c.cat) && <span className="tag cat">{catName(c.cat)}</span>}
                <Flames level={c.level} size={12} />
                <span className="spacer" />
                <FavButton card={c} />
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

function Categories({ state, actions }) {
  const [name, setName] = useState('')
  const [rename, setRename] = useState(null) // { id, name }
  const [confirmDel, setConfirmDel] = useState(null)
  const clean = normalizeText(name).slice(0, 24)
  const exists = state.categories.some((c) => c.name.toLowerCase() === clean.toLowerCase())

  const add = (e) => {
    e.preventDefault()
    if (!clean || exists) return
    actions.dispatch({ type: 'CAT_ADD', cat: { id: newCategoryId(), name: clean } })
    setName('')
    actions.toast(`Kategorie „${clean}“ angelegt.`)
  }
  const saveRename = () => {
    const n = normalizeText(rename.name).slice(0, 24)
    if (n && !state.categories.some((c) => c.id !== rename.id && c.name.toLowerCase() === n.toLowerCase())) {
      actions.dispatch({ type: 'CAT_RENAME', id: rename.id, name: n })
      setRename(null)
    }
  }

  return (
    <>
      <p className="muted">Mit Kategorien sortiert ihr eigene Karten, z. B. „Urlaub“ oder „Nur für uns“. Im Spiel <b>Mix</b> mischt ihr beliebig viele Kategorien zu einem Stapel.</p>
      <Section title="Neue Kategorie">
        <form className="inline-form" onSubmit={add}>
          <input value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder="Name der Kategorie" aria-label="Name der neuen Kategorie" />
          <button className="btn primary" type="submit" disabled={!clean || exists}>Anlegen</button>
        </form>
        {exists && <p className="muted small">Diese Kategorie gibt es schon.</p>}
      </Section>
      <Section title={`Deine Kategorien (${state.categories.length})`}>
        {state.categories.length === 0 && <p className="muted">Noch keine Kategorien.</p>}
        <ul className="card-list">
          {state.categories.map((c) => {
            const n = state.custom.filter((x) => x.cat === c.id).length
            return (
              <li key={c.id} className="card-item">
                {rename?.id === c.id ? (
                  <div className="inline-form">
                    <input value={rename.name} maxLength={24} onChange={(e) => setRename({ ...rename, name: e.target.value })} aria-label="Neuer Name" />
                    <button className="btn primary small-btn" onClick={saveRename}>OK</button>
                    <button className="btn ghost small-btn" onClick={() => setRename(null)}>Abbrechen</button>
                  </div>
                ) : (
                  <div className="card-item-meta">
                    <div>
                      <strong>{c.name}</strong>
                      <p className="muted small">{n} {n === 1 ? 'Karte' : 'Karten'}</p>
                    </div>
                    <span className="spacer" />
                    <button className="icon-btn" onClick={() => setRename({ id: c.id, name: c.name })} aria-label={`${c.name} umbenennen`}><IconPen /></button>
                    {confirmDel === c.id ? (
                      <button className="btn danger small-btn" onClick={() => { actions.dispatch({ type: 'CAT_DELETE', id: c.id }); setConfirmDel(null) }}>Löschen, Karten bleiben</button>
                    ) : (
                      <button className="icon-btn" onClick={() => setConfirmDel(c.id)} aria-label={`${c.name} löschen`}><IconTrash /></button>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </Section>
    </>
  )
}

function Favorites({ state, actions }) {
  const [confirm, setConfirm] = useState(false)
  const favs = state.favorites
  return (
    <>
      <p className="muted">Tippt bei einer Karte auf den Stern, um sie hier zu merken. Im Spiel <b>Mix</b> könnt ihr nur eure Favoriten spielen.</p>
      {favs.length === 0 && <p className="notice">Noch keine Favoriten. Der Stern sitzt oben rechts auf jeder Karte.</p>}
      <ul className="card-list">
        {favs.map((f) => (
          <li key={f.id} className="card-item" style={{ '--c': getLevel(f.level).color }}>
            <p>{f.text}</p>
            <div className="card-item-meta">
              <span className="tag">{CARD_TYPES[f.type]?.label ?? f.type}</span>
              <Flames level={f.level} size={12} />
              <span className="spacer" />
              <FavButton card={f} />
            </div>
          </li>
        ))}
      </ul>
      {favs.length > 0 && (
        confirm ? (
          <button className="btn danger block" onClick={() => { actions.dispatch({ type: 'FAV_CLEAR' }); setConfirm(false) }}>Wirklich alle Favoriten entfernen</button>
        ) : (
          <button className="link" onClick={() => setConfirm(true)}>Alle Favoriten entfernen</button>
        )
      )}
    </>
  )
}

function IO({ state, actions }) {
  const [imp, setImp] = useState('')
  const [msg, setMsg] = useState('')
  const out = exportCards(state.custom, state.categories)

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
    // Kategorien nach Namen zuordnen, fehlende anlegen.
    const byName = new Map(state.categories.map((c) => [c.name.toLowerCase(), c.id]))
    const created = []
    const cards = r.cards.map(({ catName, ...c }) => {
      if (!catName) return c
      const key = catName.toLowerCase()
      if (!byName.has(key)) {
        const id = newCategoryId() + created.length
        byName.set(key, id)
        created.push({ id, name: catName })
      }
      return { ...c, cat: byName.get(key) }
    })
    if (cards.length) actions.dispatch({ type: 'CUSTOM_IMPORT', cards, categories: created })
    setMsg(`${cards.length} importiert${created.length ? `, ${created.length} neue Kategorien` : ''}, ${r.duplicates} schon vorhanden, ${r.invalid} Zeilen unlesbar.`)
    if (cards.length) setImp('')
  }

  return (
    <>
      <Section title="Exportieren" hint="Eine Karte pro Zeile: art|stufe|kategorie|text. Speichert den Text als Backup oder schickt ihn weiter.">
        <textarea readOnly rows={7} value={out} aria-label="Exportierte Karten" onFocus={(e) => e.target.select()} />
        <div className="btn-row">
          <button className="btn secondary" onClick={copy}>Kopieren</button>
          {typeof navigator !== 'undefined' && navigator.share && <button className="btn secondary" onClick={share}>Teilen</button>}
        </div>
      </Section>
      <Section title="Importieren" hint="Fügt Karten im gleichen Format hinzu, ältere Exporte (art|stufe|text) gehen auch. Arten: wahrheit, pflicht, dirty, chemie, poker, mission, flirt, romantic, bold, wunsch, wer, noch. Stufen: normal, fun, flirty, knistern, extrem.">
        <textarea rows={6} value={imp} onChange={(e) => setImp(e.target.value)} placeholder={'KNISTERABEND-KARTEN v2\npflicht|fun||Sing {x} ein Lied vor.'} aria-label="Karten einfügen" />
        <button className="btn primary block" disabled={!imp.trim()} onClick={run}>Importieren</button>
      </Section>
      {msg && <p className="notice" role="status">{msg}</p>}
    </>
  )
}
