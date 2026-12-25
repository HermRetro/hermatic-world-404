import { brush } from '../art/brush.js'
import { constellation } from './puzzles/details.js'
import { buoy, bell, mill, ice } from './puzzles/landmarks.js'
import { prism, cap, clock, scope } from './puzzles/starlight.js'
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

const peal = [2, 0, 1, 0, 2]
const puzzles = {
  shore: {
    label: 'Pump water',
    clue: 'Match marks. Overflow goes right',
    initial: [1, 2, 2],
    limit: 4,
    target: [3, 1, 0],
    turn(s, i) {
      // The inlet must be at its mark to isolate the next tank from
      // the tide. Otherwise working that pump just equalizes the levels.
      if (i > 0 && s[i - 1] !== this.target[i - 1]) {
        s[i] = this.initial[i]
        return 'Tide flows in. Set the left gauge'
      }
      s[i] = (s[i] + 1) % 4
      if (!s[i] && i < 2) s[i + 1] = (s[i + 1] + 1) % 4
    },
    paint: buoy,
    stars: [-36, -5, -19, 12, 20, 12, 35, -5, 18, -5, 0, -23, 0, -5, -36, -5],
  },
  drowned: {
    label: 'Ring bell',
    clue: 'Follow the bronze bells in order',
    initial: [0],
    limit: peal.length + 1,
    target: [peal.length],
    turn(s, i) {
      if (i === peal[s[0]]) s[0]++
      else {
        s[0] = i === peal[0] ? 1 : 0
        return s[0] ? 'A new peal begins' : 'Echo fades. Start with the largest'
      }
    },
    paint: bell,
    stars: [-30, 14, -16, 1, -12, -12, 0, -19, 12, -12, 16, 1, 30, 14, -30, 14],
  },
  amber: {
    label: 'Turn sails',
    clue: 'Match red sails to the flags',
    initial: [0, 3, 2],
    limit: 4,
    target: [1, 3, 1],
    turn(s, i) {
      s[i] = (s[i] + 1) % 4
      // A taut belt advances the next rotor. Without tension its
      // weighted red vane falls to the bottom.
      if (i < 2) s[i + 1] = s[i] === this.target[i] ? (s[i + 1] + 1) % 4 : 2
    },
    paint: mill,
    stars: [-27, -12, 0, 0, 14, -22, 0, 0, 27, 12, 0, 0, -14, 22],
  },
  frost: {
    label: 'Slide ice',
    clue: 'Pass right in a loop. Two each',
    initial: [5, 1, 0],
    limit: 7,
    target: [2, 2, 2],
    valid: (s) => s[0] + s[1] + s[2] === 6,
    turn(s, i) {
      if (!s[i]) return 'Empty cradle. Send ice here first'
      s[i]--
      s[(i + 1) % 3]++
    },
    paint: ice,
    stars: [-37, 11, -20, -8, -9, 3, 7, -19, 24, 4, 31, -3, 41, 11],
  },
  glass: {
    label: 'Aim prism',
    clue: 'Relay the light from right to left',
    initial: [1, 2, 3],
    limit: 4,
    target: [0, 3, 1],
    turn(s, i) {
      s[i] = (s[i] + 1) % 4
      // The beam trips the spring on the next lens when it arrives.
      if (i > 0 && lit('glass', s, i)) {
        s[i - 1] = this.initial[i - 1]
        return 'Light wakes the prism to the left'
      }
    },
    paint: prism,
    stars: [-36, 5, -16, 5, 0, -19, 22, 13, -22, 13, -16, 5, 14, 0, 37, -13],
  },
  root: {
    label: 'Feed roots',
    clue: 'Grow caps. Roots feed neighbors',
    initial: [0, 1, 2],
    limit: 4,
    target: [3, 3, 3],
    turn(s, i) {
      for (let j = 0; j < 3; j++) if (Math.abs(i - j) <= 1) s[j] = (s[j] + 1) % 4
    },
    paint: cap,
    stars: [-29, 1, -13, -13, 6, -18, 21, -9, 30, 1, 5, 1, 3, 21, -7, 21, -4, 1, -29, 1],
  },
  silent: {
    label: 'Turn hands',
    clue: 'Set noon. All clocks to right turn',
    initial: [4, 3, 0],
    limit: 6,
    target: [0, 0, 0],
    turn(s, i) {
      for (let j = i; j < 3; j++) s[j] = (s[j] + 1) % 6
    },
    paint: clock,
    stars: [-20, -19, 20, -19, 0, 0, -20, 19, 20, 19, 0, 0, -20, -19],
  },
  basin: {
    label: 'Slide stars',
    clue: 'Fit the stars to the etched trail',
    initial: [4, 6, 5],
    limit: 7,
    target: [0, 0, 0],
    paint: scope,
    stars: [0, 22, -20, 11, 0, 0, 20, -11, 0, -22],
  },
}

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

function lit(id, s, i) {
  if (id === 'drowned') return s[0] > peal.lastIndexOf(i)
  if (id === 'glass') {
    // A mirror can be turned in darkness but only a live beam lights a socket.
    for (let j = i; j < 3; j++) if (s[j] !== puzzles.glass.target[j]) return false
    return true
  }
  return s[i] === puzzles[id].target[i]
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
  function act(id, i) {
    if (!label(id, i)) return ''
    const p = puzzles[id],
      s = state[id]
    motion = viewed === id && time > 0 ? { id, index: i, before: [...s], start: time } : undefined
    let notice
    if (p.turn) notice = p.turn(s, i)
    else s[i] = (s[i] + 1) % p.limit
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
    let progress = 1
    if (motion?.id === f.id && f.t > 0) {
      const fraction = Math.max(0, Math.min(1, (f.t - motion.start) / 0.28))
      progress = fraction * fraction * (3 - 2 * fraction)
    }
    if (progress === 1) motion = undefined
    const before = motion?.before ?? s
    const sockets = stations.map((u, i) => ({
      x: u - Math.round(f.ox),
      y: Math.round(f.ground(u)),
      on: lit(f.id, s, i),
      target: p.target[i],
    }))
    const complete = solved(f.id)
    connections(b, f, sockets, complete)
    for (let i = 0; i < stations.length; i++) {
      const { x, y, on, target } = sockets[i]
      if (x < -50 || x > f.W + 50) continue
      if (i === 1 && complete) constellation(b, x, Math.min(82, y - 143), p.stars, f.t)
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
        progress,
        struck: motion?.index === i,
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

  return { save, solved, label, act, paint }
}
