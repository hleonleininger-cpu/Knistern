// Tabu: Themen, die nie vorkommen. Jedes Thema ist eine Liste von Stichwörtern,
// die in Kartentexten (Kleinschreibung) gesucht werden.
export const TABU_THEMES = [
  { id: 'kuesse', label: 'Küssen', words: ['küss', 'kuss', 'schmatzer'] },
  { id: 'massage', label: 'Massagen', words: ['massier', 'massage', 'verwöhn'] },
  { id: 'beruehrung', label: 'Berührungen', words: ['streichel', 'streich', 'berühr', 'kraul', 'fingerspitzen', 'hand auf'] },
  { id: 'fluestern', label: 'Flüstern', words: ['flüster', 'hauch'] },
  { id: 'tanzen', label: 'Tanzen', words: ['tanz'] },
  { id: 'singen', label: 'Singen', words: ['sing', 'summe', 'karaoke'] },
  { id: 'fotos', label: 'Fotos & Selfies', words: ['foto', 'selfie'] },
  { id: 'familie', label: 'Familie & Kindheit', words: ['familie', 'kindheit', 'eltern', 'schulzeit'] },
  { id: 'arbeit', label: 'Arbeit & Chef', words: ['chef', 'arbeit', 'job '] },
  { id: 'ex', label: 'Frühere Beziehungen', words: ['ex-', 'exfreund', 'exfreundin', 'früheren partner', 'frühere beziehung'] },
  { id: 'alkohol', label: 'Alkohol', words: ['alkohol', 'bier', 'weinglas', 'rotwein', 'weißwein', 'drink', 'betrunken', 'schluck'] },
  { id: 'fantasie', label: 'Fantasien', words: ['fantasie'] },
  { id: 'schoss', label: 'Auf dem Schoß sitzen', words: ['schoß', 'schoss'] },
  { id: 'ausziehen', label: 'Ausziehen & Striptease', words: ['strip', 'auszieh', 'ausgezogen', 'kleidungsstück', 'unterwäsche', 'ohne kleidung', 'nackt', 'oberteil', 'knopf', 'reißverschluss', 'wegdarf'] },
  { id: 'kuscheln', label: 'Umarmen & Kuscheln', words: ['umarm', 'kuschel', 'im arm', 'unter eine decke'] },
  { id: 'augenbinde', label: 'Augenbinde', words: ['augen verbind', 'augen verbunden', 'verbinde', 'verbundenen augen', 'augenbinde'] },
]

/** Tabu-Zustand: { themes: [id,...], words: ['wort', ...] } */
export function tabuKeywords(tabu) {
  if (!tabu) return []
  const fromThemes = TABU_THEMES.filter((t) => (tabu.themes || []).includes(t.id)).flatMap((t) => t.words)
  const own = (tabu.words || []).map((w) => String(w).trim().toLowerCase()).filter(Boolean)
  return [...fromThemes, ...own]
}

export function isAllowed(text, tabu) {
  const kws = tabuKeywords(tabu)
  if (kws.length === 0) return true
  const t = String(text).toLowerCase()
  return !kws.some((k) => t.includes(k))
}

export function addTabuWord(tabu, word) {
  const w = String(word).trim().toLowerCase().slice(0, 30)
  if (!w || (tabu.words || []).includes(w)) return tabu
  return { ...tabu, words: [...(tabu.words || []), w] }
}

export function removeTabuWord(tabu, word) {
  return { ...tabu, words: (tabu.words || []).filter((w) => w !== word) }
}

export function toggleTabuTheme(tabu, id) {
  const has = (tabu.themes || []).includes(id)
  return { ...tabu, themes: has ? tabu.themes.filter((t) => t !== id) : [...(tabu.themes || []), id] }
}
