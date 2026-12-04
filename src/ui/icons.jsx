const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export const IconHome = (p) => (
  <svg {...base} {...p}><path d="M4 11.5L12 4l8 7.5V19a1.5 1.5 0 0 1-1.5 1.5h-3.5V15h-6v5.5H5.5A1.5 1.5 0 0 1 4 19z" /></svg>
)
export const IconMenu = (p) => (
  <svg {...base} {...p} strokeWidth="2.2"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
)
export const IconCards = (p) => (
  <svg {...base} {...p}><rect x="4" y="5" width="12" height="15" rx="2.5" /><path d="M8 3.5h9a2.5 2.5 0 0 1 2.5 2.5v11" /><path d="M10 12.5c1.2-1 2-1.9 2-3a1.4 1.4 0 0 0-2.6-.7 1.4 1.4 0 0 0-2.6.7c0 1.1.8 2 2 3z" /></svg>
)
export const IconSlots = (p) => (
  <svg {...base} {...p}><rect x="3" y="6" width="18" height="12" rx="3" /><path d="M9 6v12M15 6v12" /><circle cx="6" cy="12" r=".6" fill="currentColor" /><circle cx="12" cy="12" r=".6" fill="currentColor" /><circle cx="18" cy="12" r=".6" fill="currentColor" /></svg>
)
export const IconGames = (p) => (
  <svg {...base} {...p}><rect x="4" y="4" width="16" height="16" rx="4" /><circle cx="9" cy="9" r="1" fill="currentColor" /><circle cx="15" cy="15" r="1" fill="currentColor" /><circle cx="15" cy="9" r="1" fill="currentColor" /><circle cx="9" cy="15" r="1" fill="currentColor" /></svg>
)
export const IconPen = (p) => (
  <svg {...base} {...p}><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z" /><path d="M14.5 6.5l3 3" /></svg>
)
export const IconMore = (p) => (
  <svg {...base} {...p}><circle cx="6" cy="12" r="1.4" fill="currentColor" /><circle cx="12" cy="12" r="1.4" fill="currentColor" /><circle cx="18" cy="12" r="1.4" fill="currentColor" /></svg>
)
export const IconStop = (p) => (
  <svg {...base} {...p} strokeWidth="2.2"><rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" /></svg>
)
export const IconSwap = (p) => (
  <svg {...base} {...p}><path d="M7 7h11l-3-3M17 17H6l3 3" /></svg>
)
export const IconLock = (p) => (
  <svg {...base} {...p}><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
)
export const IconTrash = (p) => (
  <svg {...base} {...p}><path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13" /></svg>
)
export const IconCheck = (p) => (
  <svg {...base} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
)
export const IconClose = (p) => (
  <svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
)

export function FlameIcon({ lit = true, color = 'currentColor', size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ opacity: lit ? 1 : 0.28 }}>
      <path d="M12 2.5c1.6 3.2 5.6 5.2 5.6 10.1A5.6 5.6 0 0 1 12 18.3a5.6 5.6 0 0 1-5.6-5.7c0-2.6 1.2-4 2.5-5.5.3 1.9 1.3 2.8 2.4 3-.6-3 0-5.8.7-7.6z" fill={color} transform="translate(0 2.2)" />
    </svg>
  )
}
