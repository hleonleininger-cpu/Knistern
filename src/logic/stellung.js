// „Stellungswürfel“: Ihr legt eigene Karten der Art „Stellung“ (und optional „Vorspiel“) an,
// das Spiel würfelt eine Karte und eine zufällige Zeit. Die App enthält selbst keine Stellungen.

/** Vorspiel, falls ihr keine eigenen Vorspiel-Karten angelegt habt. Zärtlich, nichts Explizites. */
export const DEFAULT_FOREPLAY = [
  'Langes, langsames Küssen, ohne Eile.',
  'Dem anderen den Hals und die Schultern küssen.',
  'Sich gegenseitig langsam ausziehen.',
  'Eine ausgiebige Massage mit Öl, abwechselnd.',
  'Mit den Fingerspitzen langsam über den Rücken streichen.',
  'Flüstern, worauf man sich heute freut, und dabei küssen.',
  'Kuscheln und rummachen mit Kleidung, bis einer „weiter“ sagt.',
  'Sich mit verbundenen Augen streicheln lassen.',
].map((text, i) => ({ id: `vorspiel#${i}`, text, builtin: true }))

/** Zeitbereiche in Minuten (min bis max) für die Stellung. */
export const TIME_RANGES = [
  { id: 'kurz', label: '1 bis 3 Min', min: 1, max: 3 },
  { id: 'mittel', label: '2 bis 5 Min', min: 2, max: 5 },
  { id: 'lang', label: '3 bis 8 Min', min: 3, max: 8 },
]

/** Zufällige Zeit in Sekunden, in 30-Sekunden-Schritten. */
export function pickSeconds(range, rng = Math.random) {
  const steps = Math.round(((range.max - range.min) * 60) / 30)
  return range.min * 60 + Math.floor(rng() * (steps + 1)) * 30
}

/** Karte ohne Wiederholung ziehen. Sind alle durch, wird neu gemischt. */
export function pickCard(list, used = [], rng = Math.random) {
  if (!list.length) return { card: null, used }
  let cand = list.filter((c) => !used.includes(c.id))
  let base = used
  if (cand.length === 0) {
    const last = used[used.length - 1]
    cand = list.length > 1 ? list.filter((c) => c.id !== last) : list
    base = []
  }
  const card = cand[Math.floor(rng() * cand.length)]
  return { card, used: [...base, card.id] }
}

export function formatTime(sec) {
  const s = Math.max(0, Math.round(sec))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
