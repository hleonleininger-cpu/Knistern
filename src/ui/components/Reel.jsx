import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../feedback.js'
import data from '../../data/slots.json'

const JOKER = { id: 'joker', icon: data.joker.icon, label: data.joker.label }

export function Symbol({ s }) {
  if (!s) return (<div className="sym idle"><span className="sym-icon">?</span><span className="sym-label">&nbsp;</span></div>)
  return (
    <div className={'sym' + (s.id === 'joker' ? ' joker' : '')}>
      <span className="sym-icon">{s.icon}</span>
      <span className="sym-label">{s.label}</span>
    </div>
  )
}

/**
 * Eine Walze. Bei jeder Erhöhung von `spinId` rollt ein Streifen zufälliger Symbole
 * zum Ziel `symbol`. `spinId = 0` bricht ab. Danach wird onStop aufgerufen.
 */
export default function Reel({ items, symbol, spinId, duration, onStop, label, held, canHold, onHold }) {
  const [strip, setStrip] = useState(null)
  const [run, setRun] = useState(false)
  const [settled, setSettled] = useState(symbol)
  const last = useRef(symbol)
  const symRef = useRef(symbol)
  symRef.current = symbol
  const stopRef = useRef(onStop)
  stopRef.current = onStop

  useEffect(() => {
    if (!spinId) {
      setStrip(null)
      setRun(false)
      setSettled(symRef.current)
      return
    }
    if (prefersReducedMotion()) {
      const t = setTimeout(() => {
        setSettled(symRef.current)
        stopRef.current?.()
      }, 120)
      return () => clearTimeout(t)
    }
    const n = 10 + Math.round(duration / 200)
    const pool = [...items, JOKER]
    const filler = Array.from({ length: n }, () => pool[Math.floor(Math.random() * pool.length)])
    setStrip([last.current, ...filler, symbol])
    setRun(false)
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setRun(true)))
    const t = setTimeout(() => {
      setSettled(symRef.current)
      setStrip(null)
      setRun(false)
      stopRef.current?.()
    }, duration + 60)
    return () => {
      cancelAnimationFrame(r)
      clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinId])

  useEffect(() => {
    last.current = settled
  }, [settled])

  // Ohne laufende Drehung (z. B. Stufenwechsel, Neuladen) folgt die Anzeige direkt dem Wert.
  useEffect(() => {
    if (!spinId) setSettled(symbol)
  }, [symbol, spinId])

  const n = strip ? strip.length : 1
  return (
    <div className={'reel' + (held ? ' held' : '')}>
      <div className="reel-title">{label}</div>
      <div className="reel-window">
        {strip ? (
          <div
            className="reel-strip"
            style={{
              transform: run ? `translateY(-${((n - 1) / n) * 100}%)` : 'translateY(0)',
              transition: run ? `transform ${duration}ms cubic-bezier(.12,.7,.18,1)` : 'none',
            }}
            aria-hidden="true"
          >
            {strip.map((s, i) => (<Symbol key={i} s={s} />))}
          </div>
        ) : (
          <Symbol s={settled} />
        )}
      </div>
      <button className={'hold-btn' + (held ? ' on' : '')} disabled={!canHold} aria-pressed={held} onClick={onHold}>
        {held ? 'Gehalten' : 'Halten'}
      </button>
    </div>
  )
}
