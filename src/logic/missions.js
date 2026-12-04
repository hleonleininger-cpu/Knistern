// Secret Mission: jede Person bekommt geheime Aufgaben für den Abend.
// Spielzustand: { started, ended, paused, used: [ids], perPlayer, players: [[mission], [mission]] }
// mission: { id, text, level, status: 'open' | 'done' | 'skipped' }

export function newMissionGame(perPlayer = 2) {
  return { started: false, ended: false, paused: false, exhausted: false, used: [], perPlayer, players: [[], []] }
}

function pick(g, pool, rng) {
  const used = new Set(g.used)
  const cand = pool.filter((c) => !used.has(c.id))
  if (!cand.length) return null
  return cand[Math.floor(rng() * cand.length)]
}

/** Zieht eine neue Mission für Person `who`. Gibt das Spiel unverändert zurück, wenn der Stapel leer ist. */
export function addMission(g, who, pool, level, rng = Math.random) {
  const c = pick(g, pool, rng)
  if (!c) return { ...g, exhausted: true }
  const players = g.players.map((l, i) => (i === who ? [...l, { id: c.id, text: c.text, level, status: 'open' }] : l))
  return { ...g, players, used: [...g.used, c.id] }
}

/** Verteilt `perPlayer` Missionen an beide, ohne Wiederholung. */
export function deal(g, pool, level, rng = Math.random) {
  let next = { ...newMissionGame(g.perPlayer), started: true }
  for (let n = 0; n < g.perPlayer; n++) {
    next = addMission(next, 0, pool, level, rng)
    next = addMission(next, 1, pool, level, rng)
  }
  return next
}

export function setStatus(g, who, idx, status) {
  const players = g.players.map((l, i) =>
    i === who ? l.map((m, j) => (j === idx ? { ...m, status, counted: m.counted || status === 'done' } : m)) : l,
  )
  return { ...g, players }
}

/** Überspringen: alte Mission wird als übersprungen markiert, eine neue kommt dazu. */
export function skipMission(g, who, idx, pool, level, rng) {
  const marked = setStatus(g, who, idx, 'skipped')
  return addMission(marked, who, pool, level, rng)
}

export function missionScores(g) {
  return g.players.map((l) => l.filter((m) => m.status === 'done').length)
}

export function openCount(g, who) {
  return g.players[who].filter((m) => m.status === 'open').length
}
