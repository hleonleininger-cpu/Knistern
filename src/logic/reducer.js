import { defaultState, freshSession } from './state.js'
import { isLevelLocked, safeLevel } from './levels.js'
import { nextTurn, cleanName } from './players.js'
import { recordPlay, recordSip } from './stats.js'
import { stopCurrent } from './deckgame.js'

/** Merkt sich, dass ein Favorit an diesem Abend schon dran war. */
function markSeen(state, session, id) {
  if (!id || session.favSeen?.includes(id) || !state.favorites.some((f) => f.id === id)) return session
  return { ...session, favSeen: [...(session.favSeen || []), id] }
}

/** Reiner Reducer. Zufall passiert vorher (siehe store.jsx), hier nur Zustandsübergänge. */
export function reducer(state, a) {
  switch (a.type) {
    case 'SETUP': {
      const players = [cleanName(a.players[0], 'Person 1'), cleanName(a.players[1], 'Person 2')]
      return {
        ...state,
        players,
        tabu: a.tabu ?? state.tabu,
        setupDone: true,
        session: { ...freshSession(), turn: a.firstTurn === 1 ? 1 : 0 },
      }
    }
    case 'SET_PLAYERS':
      return { ...state, players: [cleanName(a.players[0], 'Person 1'), cleanName(a.players[1], 'Person 2')] }
    case 'SET_LEVEL': {
      if (isLevelLocked(a.level, state.age)) return state
      return { ...state, level: a.level, session: { ...state.session, card: null } }
    }
    case 'CONFIRM_AGE': {
      const age = [...state.age]
      age[a.index] = Boolean(a.value)
      const level = safeLevel(state.level, age)
      return { ...state, age, level, session: level === state.level ? state.session : { ...state.session, card: null } }
    }
    case 'SET_SETTING':
      return { ...state, settings: { ...state.settings, [a.key]: a.value } }
    case 'SET_SIP':
      return { ...state, sip: Boolean(a.value) }
    case 'SET_TABU':
      return { ...state, tabu: a.tabu, session: { ...state.session, card: null } }
    case 'CUSTOM_ADD':
      return { ...state, custom: [a.card, ...state.custom] }
    case 'CUSTOM_UPDATE':
      return {
        ...state,
        custom: state.custom.map((c) => (c.id === a.card.id ? { ...c, ...a.card } : c)),
        favorites: state.favorites.map((f) => (f.id === a.card.id ? { ...f, type: a.card.type ?? f.type, level: a.card.level ?? f.level, text: a.card.text ?? f.text } : f)),
      }
    case 'CUSTOM_DELETE':
      return { ...state, custom: state.custom.filter((c) => c.id !== a.id), favorites: state.favorites.filter((f) => f.id !== a.id) }
    case 'CUSTOM_IMPORT':
      return { ...state, custom: [...a.cards, ...state.custom], categories: a.categories ? [...state.categories, ...a.categories] : state.categories }
    case 'FAV_TOGGLE': {
      const has = state.favorites.some((f) => f.id === a.fav.id)
      return { ...state, favorites: has ? state.favorites.filter((f) => f.id !== a.fav.id) : [{ ...a.fav, since: a.now ?? Date.now() }, ...state.favorites] }
    }
    case 'FAV_CLEAR':
      return { ...state, favorites: [] }
    case 'CAT_ADD':
      return { ...state, categories: [...state.categories, a.cat] }
    case 'CAT_RENAME':
      return { ...state, categories: state.categories.map((c) => (c.id === a.id ? { ...c, name: a.name } : c)) }
    case 'CAT_DELETE': // Karten bleiben erhalten, verlieren nur die Kategorie
      return {
        ...state,
        categories: state.categories.filter((c) => c.id !== a.id),
        custom: state.custom.map((c) => (c.cat === a.id ? { ...c, cat: undefined } : c)),
      }
    case 'GAME_SET': {
      const cur = a.game?.history?.[a.game.index]
      const session = { ...state.session, games: { ...state.session.games, [a.mode]: a.game } }
      return { ...state, session: markSeen(state, session, cur?.id) }
    }
    case 'GAME_RESET': {
      const { [a.mode]: _drop, ...rest } = state.session.games
      return { ...state, session: { ...state.session, games: rest } }
    }
    case 'SET_CARD': {
      // slot: 'card' | 'wer' | 'noch'
      const used = { ...state.session.used, [a.key]: a.used }
      const session = { ...state.session, used }
      if (a.slot === 'card') session.card = a.card
      else session[a.slot] = { ...state.session[a.slot], card: a.card }
      return { ...state, session: markSeen(state, session, a.card?.id) }
    }
    case 'DONE': {
      // Karte abgeschlossen: zählen, Zug wechseln.
      const session = { ...state.session, card: null, turn: nextTurn(state.session.turn) }
      return { ...state, session, stats: recordPlay(state.stats, a.game, a.level, a.now) }
    }
    case 'PLAY_COUNT':
      return { ...state, stats: recordPlay(state.stats, a.game, a.level, a.now) }
    case 'SIP':
      return { ...state, stats: recordSip(state.stats, a.n ?? 1) }
    case 'SWAP_TURN':
      return { ...state, session: { ...state.session, turn: nextTurn(state.session.turn) } }
    case 'PATCH_SESSION':
      return { ...state, session: { ...state.session, ...a.patch } }
    case 'PATCH_GAME': // a.game: 'wer' | 'noch' | 'slots' | 'dice'
      return { ...state, session: { ...state.session, [a.game]: { ...state.session[a.game], ...a.patch } } }
    case 'NEW_ROUND':
      return { ...state, session: { ...state.session, used: {}, card: null } }
    case 'STOP': {
      const s = state.session
      return {
        ...state,
        stopTick: state.stopTick + 1,
        session: {
          ...s,
          card: null,
          wer: { ...s.wer, card: null },
          noch: { ...s.noch, card: null },
          slots: { ...s.slots, result: null, held: {}, spun: false, secondUsed: false },
          dice: { ...s.dice, result: null },
          games: Object.fromEntries(Object.entries(s.games || {}).map(([k, g]) => [k, k === 'mission' ? g : stopCurrent(g)])),
        },
      }
    }
    case 'RESET_ALL':
      return { ...defaultState() }
    case 'RESET_STATS':
      return { ...state, stats: defaultState().stats }
    default:
      return state
  }
}
