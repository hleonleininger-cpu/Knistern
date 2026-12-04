import { useEffect, useState } from 'react'
import { prefersReducedMotion } from '../feedback.js'
import Flames from './Flames.jsx'
import { getLevel } from '../../logic/levels.js'
import FavButton from './FavButton.jsx'

/** Spielkarte, die sich beim Erscheinen umdreht. */
export default function FlipCard({ card, text, badge, children }) {
  const [shown, setShown] = useState(prefersReducedMotion())
  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(true)
      return
    }
    setShown(false)
    const t = setTimeout(() => setShown(true), 40)
    return () => clearTimeout(t)
  }, [card?.id])

  const lv = card ? getLevel(card.level) : null
  return (
    <div className={'flip' + (shown && card ? ' shown' : '')} style={lv ? { '--c': lv.color } : undefined}>
      <div className="flip-inner">
        <div className="flip-face flip-back" aria-hidden="true">
          <img src="/icon.svg" alt="" width="84" height="84" />
        </div>
        <div className={'flip-face flip-front' + (card ? ' t-' + card.type : '')} aria-live="polite">
          {card && (
            <>
              <div className="card-head">
                <span className="badge">{badge}</span>
                <span className="card-head-r"><Flames level={card.level} size={14} /><FavButton card={card} /></span>
              </div>
              <p className="card-text">{text}</p>
              {children}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
