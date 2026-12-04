import { useState } from 'react'
import { BackBar } from '../screens/DeckGame.jsx'
import TileArt from '../art.jsx'
import { GUIDES } from '../guides.js'

const STEPS = ['Erklärung', 'Anleitung', 'Spiel']

/** Vor jedem Spiel: erst Erklärung (auf Wunsch genauer), dann Anleitung, dann geht es los. */
export default function GuideFlow({ tile, step, onStep, onBack, onPlay }) {
  const g = GUIDES[tile.id]
  const [more, setMore] = useState(false)
  const idx = step === 'explain' ? 0 : 1
  return (
    <div className="game guide" style={{ '--a': tile.a, '--b': tile.b }}>
      <BackBar onBack={onBack} title={tile.title} />
      <ol className="guide-steps" aria-label="Ablauf">
        {STEPS.map((l, i) => (
          <li key={l} className={i === idx ? 'on' : i < idx ? 'done' : ''} aria-current={i === idx ? 'step' : undefined}>
            <b>{i + 1}</b><span>{l}</span>
          </li>
        ))}
      </ol>

      <div className="guide-card" key={step}>
        <div className="guide-art"><TileArt name={tile.id} /></div>
        {step === 'explain' ? (
          <>
            <h2 className="guide-h">Erklärung</h2>
            <p className="guide-text">{g.explain}</p>
            {more && (
              <div className="guide-more" role="region" aria-label="Genauere Erklärung">
                <h3>Genauer erklärt</h3>
                <p>{g.more}</p>
              </div>
            )}
          </>
        ) : (
          <>
            <h2 className="guide-h">Anleitung</h2>
            <ol className="guide-list">
              {g.steps.map((t, i) => (
                <li key={i}><b>{i + 1}</b><span>{t}</span></li>
              ))}
            </ol>
          </>
        )}
      </div>

      <div className="actions">
        {step === 'explain' ? (
          <>
            <button className="btn primary block big" onClick={() => onStep('howto')}>Verstanden, weiter</button>
            {!more && <button className="btn secondary block" onClick={() => setMore(true)}>Ich verstehe es nicht</button>}
            <button className="link" onClick={onPlay}>Kenne ich schon, direkt spielen</button>
          </>
        ) : (
          <>
            <button className="btn primary block big" onClick={onPlay}>Zum Spiel</button>
            <button className="btn secondary block" onClick={() => onStep('explain')}>Zurück zur Erklärung</button>
          </>
        )}
      </div>
    </div>
  )
}
