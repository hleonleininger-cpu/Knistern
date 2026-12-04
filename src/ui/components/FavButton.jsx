import { useStore } from '../../store.jsx'

/** Stern zum Markieren einer Karte als Favorit. */
export default function FavButton({ card }) {
  const { state, actions } = useStore()
  if (!card?.id) return null
  const on = state.favorites.some((f) => f.id === card.id)
  return (
    <button
      className={'fav-btn' + (on ? ' on' : '')}
      aria-pressed={on}
      aria-label={on ? 'Aus Favoriten entfernen' : 'Als Favorit merken'}
      onClick={() => actions.favToggle(card)}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3.6l2.5 5.2 5.6.8-4.1 4 1 5.7L12 16.6 7 19.3l1-5.7-4.1-4 5.6-.8z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
