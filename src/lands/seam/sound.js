import { at } from '../kit/place.js'
import { source } from '../sound/source.js'
import { dry, wet } from './parts/line.js'
import { across, floorOf } from './parts/sides.js'

// One slow tune, played twice at the same time: on a piano with its lid down in the library, and on glasses in the
// sea. The notes never stop on either side, and only where she is decides which of the two she hears.

// So near to the line one hears both.
const reach = 150
/** How much of the sea is in her ears: 0 in the library, 1 in the water. */
export function wetness(w, land) {
  const { hero } = w
  if (!hero) return 0
  const { line, low } = land.state
  // In the Hem the border lies flat, and there it is her height that counts.
  const hem = hero.x < land.left + 40 * 16
  if (hem && hero.y < floorOf(19)) return 0
  const deep = hem ? (low - (hero.y - 14)) / 60 : (hero.x - line) / reach
  return Math.max(0, Math.min(1, 0.5 + deep / 2))
}

const inside = ({ hero }) =>
  !!hero &&
  hero.x > across(147) &&
  hero.x < across(152) &&
  hero.y > floorOf(48) &&
  hero.y < floorOf(52) + 2

/** The music of the land. In Between the two hands rest. */
export function music(w, land) {
  if (inside(w)) return { mix: 0, room: 'far' }
  const part = wetness(w, land)
  // Whoever holds the line and walks off with it hurries nothing: the tune only comes a little closer.
  return {
    mix: {
      lead: 1 - 0.95 * part,
      second: 0.12 + 0.88 * part,
      floor: 0.18 + 0.32 * part,
      run: 0.3 + 0.7 * part,
    },
    room: part > 0.75 ? 'hall' : 'near',
  }
}

// What is in the air of each part, once for the library and once for the sea. They stay the same lists for good:
// a new one would begin all over again.
const under = (...small) => ({
  breath: [170, 1.6, 0.03],
  hum: [26, 0.012],
  small: [['bubble', 7, 0.35], ['behind:plip', 9, 0.6], ...small],
})
const airs = {
  returns: {
    breath: [360, 1.2, 0.016],
    small: [
      ['paper', 8, 0.35],
      ['slide', 23, 0.25],
      ['settle', 13, 0.3],
      ['behind:drip', 6, 0.6],
      ['kindle', 5, 0.18],
    ],
  },
  hem: {
    breath: [240, 1.3, 0.024],
    small: [
      ['drip', 4, 0.45],
      ['thread', 11, 0.3],
      ['behind:bubble', 9, 0.6],
      ['creak', 27, 0.3],
    ],
  },
  hall: {
    breath: [420, 1.1, 0.014],
    small: [
      ['paper', 9, 0.3],
      ['tick', 2, 0.12],
      ['behind:cough', 47, 0.5],
      ['creak', 19, 0.25],
      ['flap', 13, 0.22],
    ],
  },
  stacks: {
    breath: [110, 1.6, 0.03],
    hum: [31, 0.014],
    small: [
      ['behind:knock', 17, 0.7],
      ['mouse', 21, 0.3],
      ['settle', 12, 0.35],
      ['steam', 29, 0.16],
      ['paper', 15, 0.3],
    ],
  },
  tunnel: {
    breath: [90, 1.8, 0.03],
    small: [
      ['chew', 9, 0.35],
      ['behind:settle', 13, 0.6],
    ],
  },
  narrows: {
    breath: [520, 1, 0.014],
    small: [
      ['paper', 12, 0.3],
      ['creak', 10, 0.3],
      ['moth', 6, 0.3],
      ['behind:lapping', 15, 0.6],
    ],
  },
  attic: {
    breath: [700, 1, 0.028],
    small: [
      ['creak', 8, 0.35],
      ['behind:lapping', 9, 0.8],
      ['mouse', 26, 0.25],
    ],
  },
  glass: {
    breath: [900, 1.6, 0.01],
    hum: [43, 0.008],
    small: [
      ['glass', 21, 0.14],
      ['behind:steps', 31, 0.5],
    ],
  },
  bottom: {
    breath: [120, 1.8, 0.032],
    small: [
      ['drip', 5, 0.45],
      ['behind:whale', 53, 0.4],
      ['stone', 17, 0.25],
    ],
  },
}
const seas = {
  hem: under(['behind:knock', 21, 0.5]),
  // Over the surface somebody walks about in slippers, and the thermometer ticks.
  hall: under(['lapping', 10, 0.3], ['behind:steps', 37, 0.4], ['tick', 5, 0.1]),
  stacks: under(['behind:whale', 41, 0.4], ['crab', 13, 0.25]),
  tunnel: under(['fish', 11, 0.25]),
  narrows: under(['crab', 15, 0.25], ['whoosh', 17, 0.14]),
  attic: under(['lapping', 4, 0.5], ['hum', 33, 0.2]),
  // The castle is dry inside: the sea is only on its walls.
  glass: {
    breath: [150, 1.4, 0.02],
    small: [
      ['drip', 6, 0.4],
      ['behind:bubble', 8, 0.7],
      ['stone', 23, 0.2],
    ],
  },
  bottom: under(['behind:whale', 31, 0.5], ['sand', 13, 0.25]),
}

const kinds = {
  'The Returns': 'returns',
  'The Hem': 'hem',
  'Under the Hem': 'hem',
  'The Low Stacks': 'stacks',
  'The Cellar': 'stacks',
  'The Tunnel': 'tunnel',
  'The Narrows': 'narrows',
  'The Rim': 'attic',
  'The Lamp': 'attic',
  'The Castle': 'glass',
  'The Bottom': 'bottom',
}

/** Every room with the air it has on either side. */
export const aired = (rooms) =>
  rooms.map((room) => {
    const name = kinds[room.name] ?? 'hall'
    const [here, there] = [airs[name], seas[name] ?? airs[name]]
    const air = (w, land) => (inside(w) ? 'hush' : wetness(w, land) > 0.5 ? there : here)
    return { ...room, air }
  })

// Boards in most rooms, stone in the walls; heaps of books, and the pressed leaves of the rock, are paper.
export const sound = {
  like: 'seam',
  silent: (w, land) => inside(w) && w.time >= land.state.hushAt,
  steps: { 1: 'wood', 2: 'wood', 3: 'stone', 4: 'paper', 5: 'paper', 6: 'wood' },
}

// Whoever steps into Between hears the piano strike once. After that there is nothing.
const once = {
  kind: {
    always: true,
    step(it, w) {
      const state = it.land.state
      if (!inside(w)) {
        state.hushAt = undefined
        return
      }
      if (state.hushAt !== undefined) return
      state.hushAt = w.time + 0.75
      w.noise('pluck', w.hero.x, w.hero.y - 20, { note: 4, volume: 0.6, duration: 0.7 })
    },
  },
}

const from = (col, row, side, what) => at(col, row, { ...source({ free: true, ...what }), page: side })

/** What goes on sounding by itself, each from where one can see it. */
export const sources = [
  at(149, 51, once),
  from(84, 34, dry, { sound: 'clock', every: 2, range: 230, volume: 0.45 }),
  from(102, 54, dry, { sound: 'fire', every: 1.7, range: 300, volume: 0.5 }),
  from(102, 54, wet, { sound: 'motor', every: 3.4, range: 340, volume: 0.35 }),
  from(90, 37, wet, { sound: 'bubble', every: 1.3, range: 220, volume: 0.4 }),
  from(26, 17, dry, { sound: 'drip', every: 4.1, range: 200, volume: 0.5 }),
  from(16, 34, dry, { sound: 'drip', every: 2.9, range: 240, volume: 0.4 }),
  from(67, 53, dry, { sound: 'paper', every: 6.5, range: 230, volume: 0.4 }),
  from(173, 8, wet, { sound: 'lamp', every: 7, range: 300, volume: 0.3 }),
]
