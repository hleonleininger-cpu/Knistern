import { useEffect, useState } from 'react'
import { useStore } from '../store.jsx'
import Setup from './screens/Setup.jsx'
import Games from './screens/Games.jsx'

export default function App() {
  const { state, actions, toast } = useStore()
  useEffect(() => { window.scrollTo(0, 0) }, [state.setupDone])

  // Der Stopp-Knopf soll auch per Tastatur (Esc) greifen.
  useEffect(() => {
    if (!state.setupDone) return
    const onKey = (e) => e.key === 'Escape' && !document.querySelector('[role="dialog"]') && actions.stop()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [state.setupDone, actions])

  if (!state.setupDone) {
    return (
      <>
        <div className="ambient" aria-hidden="true"><i /><i /></div>
        <div className="app">
          <main className="screen"><Setup /></main>
        </div>
      </>
    )
  }

  return (
    <>
    <div className="ambient" aria-hidden="true"><i /><i /></div>
    <div className="app">
      <main className="screen" id="main">
        <Games />
      </main>

      {toast && (
        <div className={'toast ' + toast.kind} role="status" key={toast.id}>{toast.msg}</div>
      )}
    </div>
    </>
  )
}
