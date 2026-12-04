import { useEffect, useState } from 'react'
import { useStore } from '../store.jsx'
import Setup from './screens/Setup.jsx'
import Cards from './screens/Cards.jsx'
import Slots from './screens/Slots.jsx'
import Games from './screens/Games.jsx'
import Custom from './screens/Custom.jsx'
import More from './screens/More.jsx'
import { IconCards, IconSlots, IconHome, IconPen, IconMore, IconStop } from './icons.jsx'

const TABS = [
  { id: 'start', label: 'Start', Icon: IconHome, View: Games },
  { id: 'karten', label: 'Karten', Icon: IconCards, View: Cards },
  { id: 'stop' },
  { id: 'slots', label: 'Slots', Icon: IconSlots, View: Slots },
  { id: 'eigene', label: 'Eigene', Icon: IconPen, View: Custom },
  { id: 'mehr', label: 'Mehr', Icon: IconMore, View: More },
]

export default function App() {
  const { state, actions, toast } = useStore()
  const [tab, setTab] = useState('start')
  useEffect(() => { window.scrollTo(0, 0) }, [tab, state.setupDone])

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

  const current = TABS.find((t) => t.id === tab)
  const View = current.View
  return (
    <>
    <div className="ambient" aria-hidden="true"><i /><i /></div>
    <div className="app">
      <main className="screen" id="main" key={tab}>
        <View go={setTab} />
      </main>

      {toast && (
        <div className={'toast ' + toast.kind} role="status" key={toast.id}>{toast.msg}</div>
      )}

      <nav className="tabbar" aria-label="Hauptnavigation">
        {TABS.map((t) =>
          t.id === 'stop' ? (
            <button key="stop" className="stop-btn" onClick={actions.stop} aria-label="Stopp. Beendet sofort die aktuelle Karte">
              <IconStop width={22} height={22} />
              <span>Stopp</span>
            </button>
          ) : (
            <button key={t.id} className={'tab' + (tab === t.id ? ' on' : '')} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
              <t.Icon />
              <span>{t.label}</span>
            </button>
          ),
        )}
      </nav>
    </div>
    </>
  )
}
