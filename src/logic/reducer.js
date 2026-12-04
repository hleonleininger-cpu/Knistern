import { defaultState, freshSession } from './state.js'
import { isLevelLocked, safeLevel } from './levels.js'
import { nextTurn, cleanName } from './players.js'
import { recordPlay, recordSip } from './stats.js'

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
      return { ...state, custom: state.custom.map((c) => (c.id === a.card.id ? { ...c, ...a.card } : c)) }
    case 'CUSTOM_DELETE':
      return { ...state, custom: state.custom.filter((c) => c.id !== a.id) }
    case 'CUSTOM_IMPORT':
      return { ...state, custom: [...a.cards, ...state.custom] }
    case 'SET_CARD': {
      // slot: 'card' | 'wer' | 'noch'
      const used = { ...state.session.used, [a.key]: a.used }
      const session = { ...state.session, used }
      if (a.slot === 'card') session.card = a.card
      else session[a.slot] = { ...state.session[a.slot], card: a.card }
      return { ...state, session }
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
