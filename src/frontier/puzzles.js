import { brush } from '../brush.js'
import { constellation } from './puzzles/details.js'
import { buoy, bell, mill, ice } from './puzzles/landmarks.js'
import { prism, cap, clock, scope } from './puzzles/starlight.js'
import { puzzleStops as stations } from './routes.js'

// A sequence saves only the length of the path already lit. A missed note
// never erases earlier work, even when the path visits a station twice.
function sequence(order) {
  return {
    initial: [0],
    limit: order.length + 1,
    turn(s, i) {
      if (order[s[0]] === i) s[0]++
    },
    lit: (s, i) => s[0] > order.lastIndexOf(i),
    paintOrder: order,
  }
}

const puzzles = {
  shore: {
    label: 'Pump tide',
    clue: 'Float each buoy at its arrows',
    initial: [0, 2, 1],
    limit: 3,
    target: [2, 1, 0],
    paint: buoy,
    stars: [-36, -5, -19, 12, 20, 12, 35, -5, 18, -5, 0, -23, 0, -5, -36, -5],
  },
  drowned: {
    label: 'Ring bell',
    clue: 'Ring from largest to smallest',
    ...sequence([2, 0, 1]),
    paint: bell,
    stars: [-30, 14, -16, 1, -12, -12, 0, -19, 12, -12, 16, 1, 30, 14, -30, 14],
  },
  amber: {
    label: 'Turn sails',
    clue: 'Point red sails with the flags',
    initial: [0, 1, 2],
    limit: 4,
    target: [1, 3, 1],
    paint: mill,
    stars: [-27, -12, 0, 0, 14, -22, 0, 0, 27, 12, 0, 0, -14, 22],
  },
  frost: {
    label: 'Pass ice',
    clue: 'Pass right in a loop. Two each',
    initial: [4, 2, 0],
    limit: 7,
    target: [2, 2, 2],
    valid: (s) => s[0] + s[1] + s[2] === 6,
    turn(s, i) {
      if (s[i]) {
        s[i]--
        s[(i + 1) % 3]++
      }
    },
    paint: ice,
    stars: [-37, 11, -20, -8, -9, 3, 7, -19, 24, 4, 31, -3, 41, 11],
  },
  glass: {
    label: 'Aim prism',
    clue: 'Cast each ray into its star',
    initial: [2, 0, 0],
    limit: 3,
    target: [0, 2, 1],
    paint: prism,
    stars: [-36, 5, -16, 5, 0, -19, 22, 13, -22, 13, -16, 5, 14, 0, 37, -13],
  },
  root: {
    label: 'Tap cap',
    clue: 'Light all. Neighbors flip too',
    initial: [0, 1, 0],
    limit: 2,
    target: [1, 1, 1],
    turn(s, i) {
      for (let j = 0; j < 3; j++) if (Math.abs(i - j) <= 1) s[j] ^= 1
    },
    paint: cap,
    stars: [-29, 1, -13, -13, 6, -18, 21, -9, 30, 1, 5, 1, 3, 21, -7, 21, -4, 1, -29, 1],
  },
  silent: {
    label: 'Turn hands',
    clue: 'Set noon. Right clocks turn too',
    initial: [3, 1, 0],
    limit: 4,
    target: [0, 0, 0],
    turn(s, i) {
      for (let j = i; j < 3; j++) s[j] = (s[j] + 1) % 4
    },
    paint: clock,
    stars: [-20, -19, 20, -19, 0, 0, -20, 19, 20, 19, 0, 0, -20, -19],
  },
  basin: {
    label: 'Trace star',
    clue: 'Trace columns from bottom to top',
    ...sequence([1, 0, 1, 2, 1]),
    paint: scope,
    stars: [0, 22, -20, 11, 0, 0, 20, -11, 0, -22],
  },
}

function lit(p, s, i) {
  return p.lit ? p.lit(s, i) : s[i] === p.target[i]
}

function known(id) {
  return Object.hasOwn(puzzles, id)
}

export function createPuzzles(saved = {}) {
  const state = {}
  for (const [id, p] of Object.entries(puzzles)) {
    const s = saved?.[id]
    const valid =
      Array.isArray(s) &&
      s.length === p.initial.length &&
      p.initial.every((_, i) => Number.isInteger(s[i]) && s[i] >= 0 && s[i] < p.limit) &&
      (!('valid' in p) || p.valid(s))
    state[id] = [...(valid ? s : p.initial)]
  }

  function solved(id) {
    return known(id) && stations.every((_, i) => lit(puzzles[id], state[id], i))
  }

  function atStation(id, i) {
    return known(id) && Number.isInteger(i) && i >= 0 && i < stations.length
  }

  function label(id, i) {
    if (!atStation(id, i)) return ''
    return solved(id) ? 'Star found' : puzzles[id].label
  }

  function act(id, i) {
    if (!atStation(id, i)) return ''
    if (solved(id)) return 'Constellation found'
    const p = puzzles[id],
      s = state[id]
    if (p.turn) p.turn(s, i)
    else s[i] = (s[i] + 1) % p.limit
    return solved(id) ? 'Constellation found' : p.clue
  }

  function paint(ctx, f) {
    if (!known(f.id) || f.ox > stations[2] + 50 || f.ox + f.W < stations[0] - 50) return
    const p = puzzles[f.id],
      s = state[f.id],
      b = brush(ctx)
    for (let i = 0; i < stations.length; i++) {
      const x = stations[i] - Math.round(f.ox)
      if (x < -50 || x > f.W + 50) continue
      const y = Math.round(f.ground(stations[i]))
      if (i === 1 && solved(f.id)) constellation(b, x, y - 143, p.stars, f.t)
      // Extend a level stone footing down the slope under both legs.
      const radius = f.id === 'drowned' ? 25 : f.id === 'basin' || f.id === 'shore' ? 20 : 14
      for (let u = -radius; u <= radius; u++) {
        const drop = Math.round(f.ground(stations[i] + u)) - y
        if (drop > 0) b.d(u % 8 ? '#443951' : '#302947', x + u, y, 1, drop)
      }
      p.paint(b, x, y, {
        value: s[i],
        on: lit(p, s, i),
        target: p.target?.[i],
        t: f.t,
        night: f.night,
        index: i,
        step: s[0],
        order: p.paintOrder,
      })
    }
  }

  function save() {
    return Object.fromEntries(Object.entries(state).map(([id, s]) => [id, [...s]]))
  }

  return { save, solved, label, act, paint }
}
