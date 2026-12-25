import { source } from '../sound/source.js'
import { at } from '../kit/place.js'
import { windAt } from '../kit/parts/winds.js'
import { gustIn } from './parts/wind.js'
import { yOf } from './squares.js'

// One hears where one is with closed eyes: wind high over the crowns, low in the Street and gone behind a trunk;
// wood that gives in thirds; a full inn; a heap of needles that swallows every sound.
const dusk = [
  ['bird', 4.7, 0.8, 'day'],
  ['bird', 11.3, 0.5, 'day'],
  ['wings', 21, 0.6],
  ['owl', 14, 0.7, 'night'],
  ['cricket', 2.6, 0.6, 'night'],
]
export const airs = {
  treetops: {
    breath: [900, 0.7, 0.026],
    small: [
      ...dusk,
      ['rustle', 6, 0.6],
      ['lark', 31, 0.3, 'day'],
      ['cuckoo', 67, 0.4, 'day'],
      ['creak', 17, 0.3],
    ],
  },
  street: {
    breath: [520, 0.8, 0.024],
    small: [
      ...dusk,
      ['bough', 9, 0.4],
      ['creak', 7, 0.35],
      ['rope', 13, 0.3],
      ['cloth', 11, 0.35],
      ['pigeon', 23, 0.4, 'day'],
      ['behind:door', 47, 0.5],
    ],
  },
  inn: {
    breath: [300, 1, 0.01],
    small: [
      ['fire', 2.1, 0.4],
      ['porcelain', 6.3, 0.3],
      ['spoon', 8.7, 0.35],
      ['behind:voice', 12, 0.6],
      ['bird', 9, 0.35],
      ['creak', 15, 0.3],
    ],
  },
  // Inside the old trunk: air that rises, drops, wood.
  shaft: {
    breath: [210, 1.4, 0.03],
    hum: [31, 0.006],
    small: [
      ['drip', 5.3, 0.5],
      ['bough', 8, 0.5],
      ['bough', 12.1, 0.4],
      ['behind:frog', 19, 0.5],
      ['wings', 33, 0.4],
    ],
  },
  // The chair faces the bark. One hears that nothing is the matter.
  quiet: {
    breath: [420, 0.8, 0.007],
    small: [
      ['tick', 2, 0.12],
      ['settle', 29, 0.25],
    ],
    music: 0,
  },
  needles: {
    breath: [260, 0.7, 0.012],
    small: [
      ['muffled', 13, 0.35],
      ['rustle', 9, 0.3],
      ['cricket', 3.1, 0.7, 'night'],
      ['behind:bough', 15, 0.5],
      ['mouse', 27, 0.3],
    ],
  },
  shelves: {
    breath: [180, 1.2, 0.01],
    small: [
      ['tick', 1.02, 0.22],
      ['paper', 11, 0.35],
      ['pigeon', 8.3, 0.45],
      ['settle', 17, 0.4],
      ['music-box', 41, 0.2],
    ],
  },
}

export const sound = {
  like: 'canopy',
  air: airs.treetops,
  steps: { 1: 'wood', 4: 'grass', 5: 'wood', 6: 'dirt' },
}

/** While she hangs in the wind only it and one flute are left. */
export function music(w) {
  const flies = w.hero?.gliding
  return flies ? { mix: { lead: 0.8, second: 0, floor: 0, beat: 0, run: 0 } } : {}
}

/** The music of a room, which also falls silent for whoever flies through it. */
export const within = (asks) => (w, land) =>
  w.hero?.gliding ? music(w) : typeof asks === 'function' ? asks(w, land) : asks

export const heard = {
  inn: within({ mix: { beat: 1, run: 0.6 } }),
  shaft: within({ room: 'hall', mix: { beat: 0, run: 0.3, floor: 0.6 } }),
  quiet: { mix: 0 },
  needles: within({ room: 'far', mix: { beat: 0, run: 0.5, second: 0.7 } }),
  shelves: within({ room: 'speaker', mix: { beat: 0.4, run: 0, lead: 0.7 } }),
  high: within({ mix: { beat: 0, run: 1 } }),
}

// Over the crowns the wind has a high voice and in the Street a low one. In the lee it has none.
const voice = {
  always: true,
  start: (it) => (it.air = it.gust = 0),
  step(it, w) {
    const h = w.hero
    if (!h) return
    if (w.ticks % 6 === 0) {
      it.air = Math.abs(windAt(w, h.x, h.y - 16)) / 240
      it.lane ??= it.land.things.filter((one) => one.parts && one.dir)
      it.gust = it.lane.reduce((most, one) => Math.max(most, gustIn(one, h.x)), 0)
    }
    if (it.air < 0.1) return
    const high = h.y < yOf(16)
    w.hold('wind', {
      id: it.id,
      pitch: (high ? 9 : 0) + 4 * it.gust,
      gain: Math.min(0.75, 0.22 + 0.25 * it.air + 0.25 * it.gust),
    })
  },
}

const hears = (col, row, options) => at(col, row, source({ range: 300, volume: 0.4, ...options }))
export const sounds = [
  at(100, 5, { kind: voice, id: 'wind-voice', free: true }),
  // Under the grass somebody breathes, very slowly.
  hears(72, 15, { sound: 'great-breath', every: 10, range: 520, volume: 0.35, when: '!flown' }),
  hears(52, 73, { sound: 'frog', every: 7.3, range: 420, volume: 0.45 }),
  hears(101, 51, { sound: 'tock', every: 2, range: 260, volume: 0.3 }),
  hears(194, 34, { sound: 'fire', every: 1.9, range: 220 }),
  hears(74, 69, { sound: 'steam', every: 9, range: 260, volume: 0.3 }),
  hears(130, 34, { sound: 'bee', every: 2.4, range: 300, volume: 0.35, when: '!bees' }),
  // In thirds: the two boughs that carry the Street.
  hears(64, 38, { sound: 'bough', every: 11, note: 0, range: 420 }),
  hears(166, 38, { sound: 'bough', every: 13, note: 2, range: 420 }),
].flat()
