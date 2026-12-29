import { pigeon } from '../../kit/parts/creatures/index.js'
import { jackdaw } from '../../kit/parts/creatures/coats.js'
import { note } from '../../kit/parts/notes/note.js'
import { keyhole } from '../../kit/parts/instruments/keyhole.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { at } from '../../kit/place.js'
import { doors, gap, partsOf, spot } from '../parts/dial.js'
import { dialDoors, dialFace } from '../parts/dialdoors.js'
import { small, sway } from '../parts/small.js'

// The great dial: twelve doors, a hand with a tread missing, and a face that is pleased twice a day.
const R = Math.round
const ink = '#17101c'
const hub = { x: 8240, y: 84 }
const middle = (n, down = 0) => {
  const [u, v] = spot(n / 12, doors)
  return { x: R(hub.x + u), y: R(hub.y + v + down), free: true }
}
const at12 = (n) => (w) => Math.floor(w.sky.clock()) % 12 === n
const dialOf = (it) => it.land.things.find((one) => one.name === 'dial-face')

/** A rag, and what it has been wiping for forty years. */
const rag = small({
  id: 'rag',
  w: 20,
  h: 30,
  word: 'Pull',
  sounds: 'cloth',
  draw(b, x, y, age) {
    const u = R(sway(age, 1, 4, 11))
    // The underside of the shelf carries a wire loop.
    b.d(ink, x - 2, y - 63, 5, 33)
    b.d('#814345', x - 1, y - 63, 3, 32)
    b.d('#ffcc87', x - 1, y - 55, 1, 24)
    b.d(ink, x - 1, y - 32, 3, 5)
    b.d('#ffcc87', x, y - 31, 1, 3)
    for (let v = 0; v < 20; v++) {
      const wide = 4 + (v >> 1) + (v % 5 ? 0 : 1)
      const lean = R((u * v) / 20)
      b.d(v > 17 ? ink : v % 6 < 2 ? '#d9cfc6' : '#a99fae', x - (wide >> 1) + lean, y - 28 + v, wide, 1)
    }
    b.d('#3a3440', x - 2 + R(u * 0.7), y - 14, 5, 3)
  },
})

/** A brush for the numerals. Its pot has been open since Tuesday. */
const pot = small({
  id: 'gold-pot',
  w: 18,
  h: 20,
  word: 'Turn',
  lasts: 1.6,
  sounds: ['scrape', [0.6, 'tick']],
  draw(b, x, y, age) {
    const a = age < 1.6 ? age * 7 : 0.6
    b.line(ink, x, y - 6, x + R(8 * Math.cos(a)), y - 21, 3)
    b.line('#d98a52', x, y - 6, x + R(8 * Math.cos(a)), y - 21, 1)
    b.d(ink, x - 7, y - 10, 14, 10)
    b.d('#605878', x - 6, y - 9, 12, 9)
    b.d('#a9a2c0', x - 6, y - 9, 2, 9)
    b.d('#ffcc87', x - 6, y - 10, 12, 2)
    b.d('#ffcc87', x + 3, y - 9, 2, 5)
  },
})

export const face = [
  dialDoors({ id: 'dial-doors', era: 'now' }),
  { ...dialFace({ id: 'dial-face', era: 'now' }), ...hub },
  // The hole rides on the hand, and is a step of it once it is filled.
  hole({
    art: 'clockwork-2',
    era: 'now',
    view: 'stars',
    layer: -1,
    x: hub.x,
    y: hub.y,
    place(w) {
      const [u, v] = spot(partsOf(w.sky.clock()).hour, gap)
      return [hub.x + u, hub.y + v + 8]
    },
  }),
  // Behind VI. Whoever has the piece does not have to wait for the hour.
  hole({
    art: 'still-2',
    view: 'stars',
    layer: -1,
    x: 8248,
    y: 276,
    when: (w) => at12(6)(w) || w.found.has('square:still-2'),
  }),
  // A pinned paper hangs 27 px over its foot.
  { ...note({ id: 'page:visitors-4', lies: 'pinned', when: at12(7), reach: 56 }), ...middle(7, 8 + 27) },
  {
    ...keyhole({
      id: 'dial-key',
      seconds: 6,
      up: 0,
      when: at12(11),
      reach: 56,
      onWound: (it, w) => (dialOf(it).wound = w.time),
    }),
    ...middle(11, 6),
  },
  at(131, 37, { ...rag, dx: 6 }),
  at(146, 31, pot),
  at(152, 31, small({ id: 'bell-wire', w: 12, h: 40, word: 'Pull', sounds: ['wires', [0.5, 'glass-chime', { volume: 0.4 }]], draw: wire })), // prettier-ignore
  [139, 142].map((col, n) => at(col, 31, pigeon({ id: 'jackdaw-' + n, dye: jackdaw, range: 24 }))),
]

/** A wire that goes up to the loft and rings nothing much. */
function wire(b, x, y, age) {
  const u = R(sway(age, 1, 2, 30))
  b.d('#605878', x, y - 90, 1, 56)
  b.d(ink, x - 4, y - 36 + Math.abs(u), 9, 9)
  b.disk('#d98a52', x, y - 32 + Math.abs(u), 3)
  b.d('#ffcc87', x - 1, y - 34 + Math.abs(u), 2, 1)
}
