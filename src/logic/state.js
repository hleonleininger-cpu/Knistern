import { emptyStats } from './stats.js'
import { safeLevel } from './levels.js'
import { cleanName } from './players.js'

export const STORAGE_KEY = 'knisterabend:v1'
export const STATE_VERSION = 1

export function freshSession() {
  return {
    turn: 0,
    startedAt: Date.now(), // Beginn des Abends, für die Favoriten-Regel
    favSeen: [], // IDs der Favoriten, die an diesem Abend schon dran waren
    used: {},
    card: null, // { id, type, level, text }
    wer: { card: null, score: [0, 0] },
    noch: { card: null, score: [0, 0] },
    slots: { result: null, held: {}, spun: false, secondUsed: false, level: null },
    dice: { result: null, level: null },
    games: {}, // Spielstände der Karten-Modi: dirty, chemie, poker, mix, mission
  }
}

export function defaultState() {
  return {
    v: STATE_VERSION,
    setupDone: false,
    players: ['', ''],
    age: [false, false],
    level: 'normal',
    sip: false,
    settings: { sound: true, vibrate: true, fontScale: 1 },
    tabu: { themes: [], words: [] },
    custom: [],
    categories: [], // { id, name }
    favorites: [], // { id, type, level, text }
    stats: emptyStats(),
    session: freshSession(),
    stopTick: 0,
  }
}

/** Mischt gespeicherte Daten mit Standardwerten und fängt kaputte Eingaben ab. */
export function hydrate(raw) {
  const d = defaultState()
  if (!raw || typeof raw !== 'object') return d
  const s = { ...d, ...raw }
  s.settings = { ...d.settings, ...(raw.settings || {}) }
  s.tabu = {
    themes: Array.isArray(raw.tabu?.themes) ? raw.tabu.themes : [],
    words: Array.isArray(raw.tabu?.words) ? raw.tabu.words : [],
  }
  s.custom = Array.isArray(raw.custom) ? raw.custom.filter((c) => c && c.id && c.text && c.type && c.level) : []
  s.categories = Array.isArray(raw.categories) ? raw.categories.filter((c) => c && c.id && c.name) : []
  s.favorites = Array.isArray(raw.favorites) ? raw.favorites.filter((f) => f && f.id && f.text && f.level) : []
  s.favorites = s.favorites.map((f) => (Number.isFinite(f.since) ? f : { ...f, since: Date.now() }))
  s.stats = { ...emptyStats(), ...(raw.stats || {}) }
  s.session = { ...freshSession(), ...(raw.session || {}) }
  s.session.wer = { ...freshSession().wer, ...(raw.session?.wer || {}) }
  s.session.noch = { ...freshSession().noch, ...(raw.session?.noch || {}) }
  s.session.slots = { ...freshSession().slots, ...(raw.session?.slots || {}) }
  s.session.dice = { ...freshSession().dice, ...(raw.session?.dice || {}) }
  if (!Array.isArray(s.session.favSeen)) s.session.favSeen = []
  if (!Number.isFinite(s.session.startedAt)) s.session.startedAt = Date.now()
  s.session.games = raw.session?.games && typeof raw.session.games === 'object' ? raw.session.games : {}
  s.players = [0, 1].map((i) => cleanName(raw.players?.[i], ''))
  s.age = [Boolean(raw.age?.[0]), Boolean(raw.age?.[1])]
  s.level = safeLevel(s.level, s.age)
  s.setupDone = Boolean(raw.setupDone) && s.players[0] !== '' && s.players[1] !== ''
  s.session.turn = s.session.turn === 1 ? 1 : 0
  if (![0.9, 1, 1.15, 1.3].includes(s.settings.fontScale)) s.settings.fontScale = 1
  s.stopTick = 0
  return s
}

export function loadState(storage = globalThis.localStorage) {
  try {
    const txt = storage?.getItem(STORAGE_KEY)
    return hydrate(txt ? JSON.parse(txt) : null)
  } catch {
    return defaultState()
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
