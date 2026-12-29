import { lit, peal, puzzles } from './puzzles/machines.js'
import { brush } from '../art/brush.js'
import { constellation } from './puzzles/details.js'
import { projection } from './puzzles/projection.js'
import { connections } from './puzzles/connections.js'
import { routes, markers } from './routes.js'

// Use the same ground coordinates as interaction and sound. The distance
// between stations can vary, even within one puzzle.
const stops = new Map(
  routes
    .filter((zone) => !zone.ride)
    .map((zone) => [
      zone.id,
      markers(zone)
        .filter((site) => site.kind === 'puzzle')
        .map((site) => site.x),
    ]),
)

function valid(s, length, limit) {
  if (!Array.isArray(s) || s.length !== length) return false
  for (const n of s) if (!Number.isInteger(n) || n < 0 || n >= limit) return false
  return true
}

// Unversioned campfires had three levels of water and light, binary fungi,
// and two prefix counters. Validate in the old domain before mapping a lit
// socket to its new setting. An unfinished chart must never become a star.
function legacy(id, s) {
  switch (id) {
    case 'shore':
      if (valid(s, 3, 3)) return [s[0] === 2 ? 3 : s[0], s[1], s[2]]
      break
    case 'glass':
      if (valid(s, 3, 3)) return [s[0], s[1] === 2 ? 3 : s[1], s[2]]
      break
    case 'root':
      if (valid(s, 3, 2)) return s.map((v) => v * 3)
      break
    case 'drowned':
      if (valid(s, 1, 4)) return [s[0] === 3 ? peal.length : s[0]]
      break
    case 'silent':
      // The old clocks advanced by three hours. Round to the nearest
      // two-hour tick while keeping noon unique.
      if (valid(s, 3, 4)) return s.map((v) => Math.round(v * 1.5))
      break
    case 'basin':
      // A partially traced chart can be finished with exactly the same
      // remaining column presses as before.
      if (valid(s, 1, 6) && s[0] > 0) {
        const remaining = [1, 0, 1, 2, 1].slice(s[0])
        const offsets = [0, 0, 0]
        for (const column of remaining) offsets[column] = (offsets[column] + 6) % 7
        return offsets
      }
      break
    default:
      return s
  }
}

export function createPuzzles(saved = {}) {
  const state = {}
  for (const [id, p] of Object.entries(puzzles)) {
    const s =
      saved?.version === undefined ? legacy(id, saved?.[id]) : saved.version === 2 ? saved[id] : null
    const ok = valid(s, p.initial.length, p.limit) && (!('valid' in p) || p.valid(s))
    state[id] = [...(ok ? s : p.initial)]
  }

  function solved(id) {
    return stops.has(id) && puzzles[id].target.every((v, i) => state[id][i] === v)
  }

  function label(id, i) {
    if (!stops.has(id) || !Number.isInteger(i) || i < 0 || i >= 3 || solved(id)) return ''
    return puzzles[id].label
  }

  // Movement is visual only. Committing a turn never depends on a frame,
  // elapsed time or the animation finishing before the next input.
  let motion, viewed, time
  function act(id, i, tool = 'hand', other = -1) {
    if (!label(id, i)) return ''
    const p = puzzles[id],
      s = state[id]
    motion =
      viewed === id && time > 0 ? { id, index: i, before: [...s], start: time, tool, other } : undefined
    const notice = p.turn(s, i, tool, other)
    return solved(id) ? 'Constellation found' : notice || p.clue
  }

  function paint(ctx, f) {
    const stations = stops.get(f.id)
    if (!stations || f.ox > stations[2] + 50 || f.ox + f.W < stations[0] - 50) return
    const p = puzzles[f.id],
      s = state[f.id],
      b = brush(ctx)
    viewed = f.id
    time = f.t
    // Leave room for the impulse to travel between the farthest pair.
    // All logical state, including saves, changes on the original tick.
    const age = motion?.id === f.id && f.t > 0 ? Math.max(0, f.t - motion.start) : Infinity
    if (age > 0.94 || f.reduced) motion = undefined
    const active = motion
    const before = active?.before ?? s
    function movement(i) {
      if (!active) return 1
      const distance = Math.abs(i - active.index)
      const delay =
        f.id === 'frost' && s[i] > before[i]
          ? 0.52
          : f.id === 'silent'
            ? 0.24 * distance
            : f.id === 'root'
              ? active.tool === 'cable' && i === active.other
                ? 0.45
                : 0.28 * distance
              : f.id === 'amber' || f.id === 'glass' || f.id === 'shore'
                ? 0.21 * distance
                : 0
      const p = Math.max(0, Math.min(1, (age - delay) / 0.28))
      return p * p * (3 - 2 * p)
    }
    const sockets = stations.map((u, i) => ({
      index: i,
      value: s[i],
      previous: before[i],
      x: u - Math.round(f.ox),
      y: Math.round(f.ground(u)),
      on: lit(f.id, s, i),
      target: p.target[i],
    }))
    const complete = solved(f.id)
    connections(b, f, sockets, complete, active, age)
    if (f.id === 'basin' && !complete && f.away?.project) projection(b, sockets[1].x, s)
    for (let i = 0; i < stations.length; i++) {
      const { x, y, on, target } = sockets[i]
      if (x < -50 || x > f.W + 50) continue
      if (i === 1 && complete && (!active || age > 0.84))
        constellation(b, x, Math.min(82, y - 143), p.stars, f.t)
      // Extend a level stone footing down the slope under both legs.
      const radius = f.id === 'drowned' ? 25 : f.id === 'basin' || f.id === 'shore' ? 20 : 14
      for (let u = -radius; u <= radius; u++) {
        const drop = Math.round(f.ground(stations[i] + u)) - y
        if (drop > 0) b.d(u % 8 ? '#443951' : '#302947', x + u, y, 1, drop)
      }
      p.paint(b, x, y, {
        value: s[i],
        previous: before[i],
        before,
        progress: movement(i),
        struck: active?.index === i,
        tool: active?.tool,
        heard: f.away?.reaction?.index === i,
        echo: f.away?.echo?.index === i,
        on,
        target,
        t: f.t,
        night: f.night,
        index: i,
        state: s,
        order: peal,
        powered: i === 2 || sockets[i + 1].on,
        complete,
      })
    }
  }

  function save() {
    return { version: 2, ...Object.fromEntries(Object.entries(state).map(([id, s]) => [id, [...s]])) }
  }

  const lights = (id) => (stops.has(id) ? stops.get(id).map((_, i) => lit(id, state[id], i)) : [])
  return { save, solved, label, act, paint, lights }
}
