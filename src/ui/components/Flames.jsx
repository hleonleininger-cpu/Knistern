import { FlameIcon } from '../icons.jsx'
import { getLevel } from '../../logic/levels.js'

/** Flammen-Anzeige: 5 Flammen, so viele leuchten wie die Stufe. */
export default function Flames({ level, size = 16 }) {
  const lv = getLevel(level)
  return (
    <span className="flames" role="img" aria-label={`Hitze ${lv.flames} von 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <FlameIcon key={n} lit={n <= lv.flames} color={lv.color} size={size} />
      ))}
    </span>
  )
}
