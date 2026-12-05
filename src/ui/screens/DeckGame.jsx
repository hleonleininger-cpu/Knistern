import { useEffect, useRef, useState } from 'react'
import { useStore } from '../../store.jsx'
import { MODES, NEAR_MODES } from '../modes.js'
import { CARD_TYPES, MIX_TYPES, NEAR_TYPES } from '../../logic/deck.js'
import { TABU_THEMES, toggleTabuTheme } from '../../logic/tabu.js'
import { currentEntry, remainingIn, scoresOf, SCORING, summarize } from '../../logic/deckgame.js'
import { fillName, otherIndex } from '../../logic/players.js'
import { getLevel } from '../../logic/levels.js'
import HeatBar from '../components/HeatBar.jsx'
import Flames from '../components/Flames.jsx'
import Modal from '../components/Modal.jsx'
import FavButton from '../components/FavButton.jsx'
import { Chip, Segmented } from '../components/common.jsx'

export function BackBar({ onBack, title, icon }) {
  const { actions } = useStore()
  return (
    <div className="backbar">
      <button className="back-btn" onClick={onBack} aria-label="Zurück zur Startseite">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        <span>Start</span>
      </button>
      <h1 className="display bar-title">{icon} {title}</h1>
      <button className="stop-pill" onClick={actions.stop} aria-label="Stopp. Beendet sofort die aktuelle Karte">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor" /></svg>
        <span>Stopp</span>
      </button>
    </div>
  )
}

function caption(mode, entry, players) {
  const by = players[entry.by]
  const other = players[otherIndex(entry.by)]
  if (mode === 'poker') return `${by} fragt, ${other} bleibt ernst`
  if (mode === 'chemie') return `${by} beginnt, dann ${other}`
  if (mode === 'dirty') return `${by} antwortet zuerst`
  return `${by} ist dran`
}

const HINTS = {
  dirty: 'Beide antworten. Die cleverste Antwort bekommt den Punkt.',
  chemie: 'Erst beide für sich, dann vergleichen.',
  poker: 'Fragende Person liest vor und bleibt trocken.',
  mix: 'Freiwillig. Überspringen ist jederzeit okay.',
  wirspiel: 'Beide haben Ja oder Vielleicht gesagt. Trotzdem gilt: Heute nur, was sich gut anfühlt.',
  flirt: 'Nur, wenn ihr beide wollt. Nein sagen ist okay.',
  romantic: 'Nur, wenn ihr beide wollt. Nein sagen ist okay.',
  bold: 'Nur, wenn ihr beide wollt. „Pass“ ist eine gültige Antwort.',
  runde: 'Nur, wenn ihr beide wollt. Nein sagen ist okay.',
}
const NEAR_HINT = 'Nur, wenn ihr beide wollt. Nein sagen ist okay.'

export default function DeckGame({ mode, onBack }) {
  const { state, actions } = useStore()
  const { players } = state
  const game = state.session.games[mode]
  const cfg = MODES[mode]
  const [overview, setOverview] = useState(false)
  const prevIndex = useRef(game?.index ?? 0)
  const idx = game?.index ?? 0
  const dir = idx >= prevIndex.current ? 'next' : 'back'
  useEffect(() => { prevIndex.current = idx }, [idx])
  const near = NEAR_MODES.includes(mode)
  // Hintergrundfarbe passend zur Kategorie der aktuellen Karte
  const themeType = near && game?.started && !game.ended && !game.paused ? currentEntry(game)?.type : null
  useEffect(() => {
    const el = document.documentElement
    if (themeType) el.dataset.mode = themeType
    else delete el.dataset.mode
    return () => { delete el.dataset.mode }
  }, [themeType])

  const head = <BackBar onBack={onBack} title={cfg.title} icon={cfg.icon} />

  // ---- Spielende ----
  if (game?.ended) {
    const sum = summarize(game)
    const sc = scoresOf(mode, game.history)
    return (
      <div className="game">
        {head}
        <div className="panel">
          <h2 className="display">{game.finished ? 'Runde geschafft' : game.exhausted ? 'Alle Karten gespielt' : 'Spiel beendet'}</h2>
          <p className="muted">{sum.played} gespielt · {sum.skipped} übersprungen</p>
          {SCORING[mode] && <ScoreLine mode={mode} players={players} sc={sc} big />}
        </div>
        <Overview mode={mode} game={game} players={players} />
        <div className="actions">
          {!game.exhausted && !game.finished && (
            <button className="btn secondary block" onClick={() => actions.gamePatch(mode, { ended: false })}>Weiterspielen</button>
          )}
          <button className="btn primary block" onClick={() => {
            const keep = Object.fromEntries(['sources', 'cats', 'limit'].filter((k) => game[k] !== undefined).map((k) => [k, game[k]]))
            if (Object.keys(keep).length) actions.dispatch({ type: 'GAME_SET', mode, game: keep })
            else actions.dispatch({ type: 'GAME_RESET', mode })
          }}>
            Neues Spiel
          </button>
        </div>
      </div>
    )
  }

  // ---- Intro / noch nicht gestartet ----
  if (!game || !game.started) {
    const { pool } = actions.gameSetup(mode)
    return (
      <div className="game">
        {head}
        <HeatBar />
        <div className="panel intro">
          <p>{cfg.intro}</p>
          <ul className="plain muted small">{cfg.rules.map((r) => <li key={r}>{r}</li>)}</ul>
          {mode === 'mix' && <MixSources game={game} />}
          {near && <NearSetup mode={mode} game={game} count={pool.length} />}
          <p className="muted small">{pool.length} Karten in dieser Auswahl</p>
        </div>
        <div className="actions">
          <button className="btn primary block big" disabled={pool.length === 0} onClick={() => actions.gameStart(mode, mode === 'mix' ? { sources: game?.sources ?? ['wahrheit', 'pflicht', 'dirty'] } : near ? { limit: game?.limit ?? 20, ...(mode === 'runde' ? { cats: game?.cats ?? NEAR_TYPES } : {}) } : {})}>
            Spiel starten
          </button>
        </div>
      </div>
    )
  }

  const { pool } = actions.gameSetup(mode)
  const entry = currentEntry(game)
  const left = remainingIn(game, pool)
  const sc = scoresOf(mode, game.history)

  // ---- Pause ----
  if (game.paused) {
    return (
      <div className="game">
        {head}
        <div className="panel center">
          <h2 className="display">Pause</h2>
          <p className="muted">Die Karte ist verdeckt. Durchatmen, trinken, kurz quatschen.</p>
          {SCORING[mode] && <ScoreLine mode={mode} players={players} sc={sc} />}
        </div>
        <HeatBar />
        <div className="actions">
          <button className="btn primary block big" onClick={() => actions.gamePatch(mode, { paused: false })}>Weiterspielen</button>
          <button className="btn ghost block" onClick={() => actions.gamePatch(mode, { ended: true, paused: false })}>Spiel beenden</button>
        </div>
      </div>
    )
  }

  const lv = getLevel(entry.level)
  const rate = (patch) => actions.gameRate(mode, patch)

  return (
    <div className="game">
      {head}
      {SCORING[mode] && <ScoreLine mode={mode} players={players} sc={sc} />}

      <div className="stage">
        <div className="deck" style={{ '--c': lv.color }}>
          <div className="deck-layer l2" aria-hidden="true" />
          <div className="deck-layer l1" aria-hidden="true" />
          {game.stopped ? (
            <article className="dcard stopped" key={'stop' + idx}>
              <p className="card-text">Gestoppt. Diese Karte ist beendet.</p>
              <p className="muted">Weiter nur, wenn ihr beide wollt.</p>
            </article>
          ) : (
            <article key={entry.id} className={`dcard enter-${dir} t-${near ? entry.type : mode}`}>
              <div className="card-head">
                <span className="badge">{entry.badge ?? CARD_TYPES[entry.type]?.label}</span>
                <span className="card-head-r"><Flames level={entry.level} size={14} /><FavButton card={entry} /></span>
              </div>
              <p className="dcard-by">{caption(mode, entry, players)}</p>
              {entry.img && <img className="dcard-img" src={entry.img} alt="Foto zur Karte" />}
              <p className="card-text">{fillName(entry.text, players[otherIndex(entry.by)])}</p>
              <p className="card-foot">{near ? (mode === 'bold' || entry.type === 'bold' ? HINTS.bold : NEAR_HINT) : HINTS[mode]}</p>
            </article>
          )}
        </div>
        <p className="muted center small" aria-live="polite">
          {game.limit ? `Karte ${Math.min(game.limit, game.history.filter((e) => !e.skipped).length || 1)} von ${game.limit}` : `Karte ${idx + 1}`} · noch {left} übrig{entry.skipped && !game.stopped ? ' · übersprungen' : ''}
        </p>
      </div>

      {!game.stopped && <Rating mode={mode} entry={entry} players={players} rate={rate} />}

      <div className="actions">
        <button className="btn primary block" onClick={() => actions.gameMove(mode, 'next')}>
          {game.stopped ? 'Neue Karte' : 'Nächste Karte'}
        </button>
        <div className="btn-row">
          <button className="btn secondary" disabled={idx <= 0} onClick={() => actions.gameMove(mode, 'back')}>Zurück</button>
          <button className="btn secondary" disabled={game.stopped} onClick={() => actions.gameMove(mode, 'skip')}>Überspringen</button>
        </div>
        <div className="link-row">
          <button className="link" onClick={() => setOverview(true)}>Übersicht ({game.history.length})</button>
          <button className="link" onClick={() => actions.gamePatch(mode, { paused: true })}>Pause</button>
          <button className="link" onClick={() => actions.gamePatch(mode, { ended: true })}>Beenden</button>
        </div>
      </div>

      {overview && (
        <Modal title="Bisher gespielt" onClose={() => setOverview(false)}>
          <Overview mode={mode} game={game} players={players} onPick={(i) => { actions.gameJump(mode, i); setOverview(false) }} />
        </Modal>
      )}
    </div>
  )
}

function ScoreLine({ mode, players, sc, big }) {
  if (mode === 'chemie') {
    return <div className={'score' + (big ? ' big' : '')}><span className="score-unit">Chemie-Punkte</span><b>{sc.shared}</b></div>
  }
  return (
    <div className={'score' + (big ? ' big' : '')} aria-label={`Punkte: ${players[0]} ${sc.scores[0]}, ${players[1]} ${sc.scores[1]}`}>
      <span><b>{sc.scores[0]}</b> {players[0]}</span>
      <span className="score-unit">Punkte</span>
      <span>{players[1]} <b>{sc.scores[1]}</b></span>
    </div>
  )
}

function Rating({ mode, entry, players, rate }) {
  const toggle = (key, value) => rate({ [key]: entry[key] === value ? null : value })
  if (mode === 'dirty') {
    return (
      <div className="rating" role="group" aria-label="Wer hatte die beste Antwort?">
        <p className="muted small center">Wer hatte die beste Antwort?</p>
        <div className="rate-row">
          <button aria-pressed={entry.award === 0} className={'rate' + (entry.award === 0 ? ' on' : '')} onClick={() => toggle('award', 0)}>{players[0]}</button>
          <button aria-pressed={entry.award === 'both'} className={'rate' + (entry.award === 'both' ? ' on' : '')} onClick={() => toggle('award', 'both')}>Beide</button>
          <button aria-pressed={entry.award === 1} className={'rate' + (entry.award === 1 ? ' on' : '')} onClick={() => toggle('award', 1)}>{players[1]}</button>
        </div>
      </div>
    )
  }
  if (mode === 'poker') {
    return (
      <div className="rating" role="group" aria-label="Wie ist es gelaufen?">
        <div className="rate-row two">
          <button aria-pressed={entry.result === 'ernst'} className={'rate' + (entry.result === 'ernst' ? ' on' : '')} onClick={() => toggle('result', 'ernst')}>Ernst geblieben</button>
          <button aria-pressed={entry.result === 'gelacht'} className={'rate' + (entry.result === 'gelacht' ? ' on' : '')} onClick={() => toggle('result', 'gelacht')}>Gelacht</button>
        </div>
      </div>
    )
  }
  if (mode === 'chemie') {
    return (
      <div className="rating" role="group" aria-label="Habt ihr übereingestimmt?">
        <div className="rate-row two">
          <button aria-pressed={entry.result === 'match'} className={'rate' + (entry.result === 'match' ? ' on' : '')} onClick={() => toggle('result', 'match')}>Match</button>
          <button aria-pressed={entry.result === 'nomatch'} className={'rate' + (entry.result === 'nomatch' ? ' on' : '')} onClick={() => toggle('result', 'nomatch')}>Kein Match</button>
        </div>
      </div>
    )
  }
  return null
}

function Overview({ mode, game, players, onPick }) {
  const { state } = useStore()
  return (
    <ol className="overview">
      {game.history.map((e, i) => {
        const fav = state.favorites.some((f) => f.id === e.id)
        const tag = e.skipped ? 'übersprungen' : e.award === 0 ? `Punkt ${players[0]}` : e.award === 1 ? `Punkt ${players[1]}` : e.award === 'both' ? 'Punkt für beide' : e.result === 'ernst' ? 'ernst' : e.result === 'gelacht' ? 'gelacht' : e.result === 'match' ? 'Match' : e.result === 'nomatch' ? 'kein Match' : null
        const body = (
          <>
            <span className="ov-n">{i + 1}</span>
            <span className="ov-text">{fillName(e.text, players[otherIndex(e.by)])}</span>
            <span className="ov-tags">
              {fav && <span className="tag fav">★</span>}
              {tag && <span className={'tag' + (e.skipped ? ' skip' : '')}>{tag}</span>}
            </span>
          </>
        )
        return (
          <li key={e.id} className={i === game.index && !game.ended ? 'cur' : ''}>
            {onPick ? <button className="ov-row" onClick={() => onPick(i)}>{body}</button> : <div className="ov-row">{body}</div>}
          </li>
        )
      })}
      {game.history.length === 0 && <li className="muted">Noch keine Karten.</li>}
    </ol>
  )
}

function MixSources({ game }) {
  const { state, actions } = useStore()
  const sources = game?.sources ?? ['wahrheit', 'pflicht', 'dirty']
  const toggle = (id) => {
    const next = sources.includes(id) ? sources.filter((s) => s !== id) : [...sources, id]
    actions.gamePatch('mix', { sources: next })
  }
  const favs = state.favorites.length
  return (
    <div className="mix-sources">
      <h3 className="section-title">Quellen</h3>
      <div className="chips">
        {MIX_TYPES.map((t) => (
          <Chip key={t} on={sources.includes(t)} onClick={() => toggle(t)}>{CARD_TYPES[t].label}</Chip>
        ))}
        {state.categories.map((c) => (
          <Chip key={c.id} on={sources.includes('cat:' + c.id)} onClick={() => toggle('cat:' + c.id)}>{c.name}</Chip>
        ))}
        <Chip on={sources.includes('fav')} onClick={() => toggle('fav')}>★ Favoriten ({favs})</Chip>
      </div>
      {state.categories.length === 0 && <p className="muted small">Eigene Kategorien legt ihr unter Eigene an.</p>}
    </div>
  )
}

const LIMITS = [
  { id: '10', label: '10' },
  { id: '20', label: '20' },
  { id: '30', label: '30' },
  { id: '0', label: 'Alle' },
]

function NearSetup({ mode, game, count }) {
  const { state, actions } = useStore()
  const cats = game?.cats ?? NEAR_TYPES
  const limit = game?.limit ?? 20
  const setTabu = (tabu) => actions.dispatch({ type: 'SET_TABU', tabu })
  const toggleCat = (t) => {
    const next = cats.includes(t) ? cats.filter((c) => c !== t) : [...cats, t]
    if (next.length === 0) return
    actions.gamePatch(mode, { cats: next })
  }
  return (
    <div className="near-setup">
      {mode === 'runde' && (
        <div>
          <h3 className="section-title">Kategorien</h3>
          <div className="chips">
            {NEAR_TYPES.map((t) => (
              <Chip key={t} className={'chip cat-' + t} on={cats.includes(t)} onClick={() => toggleCat(t)}>{CARD_TYPES[t].label}</Chip>
            ))}
          </div>
          <p className="muted small">Mindestens eine Kategorie bleibt an.</p>
        </div>
      )}
      <div>
        <h3 className="section-title">Wie viele Karten?</h3>
        <Segmented label="Kartenanzahl" options={LIMITS} value={String(limit)} onChange={(v) => actions.gamePatch(mode, { limit: Number(v) })} />
        <p className="muted small">{limit === 0 || limit > count ? `Alle ${count} Karten der Auswahl` : `${limit} Karten, übersprungene zählen nicht mit`}</p>
        <p className="muted small">Gespielt wird bis zur eingestellten Stufe: je höher die Stufe oben, desto mehr Karten und desto mehr Nähe.</p>
      </div>
      <div>
        <h3 className="section-title">Eure Grenzen</h3>
        <p className="muted small">Tippt an, was nicht vorkommen soll. Das gilt für alle Spiele und lässt sich unter Mehr · Tabus ändern.</p>
        <div className="chips">
          {TABU_THEMES.map((t) => (
            <Chip key={t.id} on={state.tabu.themes.includes(t.id)} onClick={() => setTabu(toggleTabuTheme(state.tabu, t.id))}>{t.label}</Chip>
          ))}
        </div>
      </div>
    </div>
  )
}
