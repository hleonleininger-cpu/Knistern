// Die fünf Hitze-Stufen. Reihenfolge = Intensität.
export const LEVELS = [
  { id: 'normal', name: 'Normal', hint: 'Kennenlernen, Alltag, Wärme', flames: 1, color: '#8fb8d4', locked: false },
  { id: 'fun', name: 'Fun', hint: 'Quatsch, Lachen, Mut zur Peinlichkeit', flames: 2, color: '#e3c27a', locked: false },
  { id: 'flirty', name: 'Flirty', hint: 'Komplimente, Blicke, Herzklopfen', flames: 3, color: '#f29ab0', locked: false },
  { id: 'knistern', name: 'Knistern', hint: 'Küsse, Massagen, Flüstern', flames: 4, color: '#f0644f', locked: true },
  { id: 'extrem', name: 'Extrem', hint: 'Glühend, aber immer sinnlich statt explizit', flames: 5, color: '#ffa726', locked: true },
]

export const LEVEL_IDS = LEVELS.map((l) => l.id)

export function getLevel(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0]
}

/** Beide Personen müssen "18 oder älter" bestätigt haben. */
export function isAgeConfirmed(age) {
  return Boolean(age && age[0] && age[1])
}

export function isLevelLocked(levelId, age) {
  const lvl = getLevel(levelId)
  return lvl.locked && !isAgeConfirmed(age)
}

export function unlockedLevels(age) {
  return LEVELS.filter((l) => !isLevelLocked(l.id, age)).map((l) => l.id)
}

/** Fällt auf die höchste erlaubte Stufe zurück, falls die gewählte gesperrt ist. */
export function safeLevel(levelId, age) {
  if (!LEVEL_IDS.includes(levelId)) return 'normal'
  if (!isLevelLocked(levelId, age)) return levelId
  const ok = unlockedLevels(age)
  return ok[ok.length - 1]
}
