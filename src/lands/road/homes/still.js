import { ink } from '../../../art/brush.js'
import * as art from '../../kit/parts/rides/art.js'
import { prompts } from '../../words.js'
import { lift } from '../vehicles/shaft.js'
import { afterwards, birds, foremost, ground, landmark } from './landmark.js'
import { fall, foam, rill, water } from './water.js'

// The icefall. Whole again it lets go, and what was ice is water: it comes down from the tank of the railway on both
// sides of the pylon, and between the two it goes back up and carries a raft to the platform of the Star Rail.
const R = Math.round
const { wood, iron } = art
const middle = 8195
const deck = -734
const foot = ground(middle)
const falls = [
  [8158, 8175],
  [8215, 8232],
]
const drain = 8094
/** The ice needs a moment to be gone, as it says itself in `blocks/ice.js`. */
const after = 1.2

const cascade = landmark('still', {
  x: middle,
  y: foot,
  w: 260,
  h: foot - deck + 60,
  step(it, w) {
    if (it.at === null || w.ticks % 90) return
    // Leave the first two seconds to the click of the square.
    if (w.time - it.at >= 2) w.noise('pour', middle, foot, { soft: true, range: 320 })
    if (!w.reduced)
      for (const [left, right] of falls) {
        const x = (left + right) / 2
        const colors = [water.light, water.skin]
        w.puff({ x, y: ground(x) - 2, count: 5, wide: 9, vy: -60, spread: 40, gravity: 260, colors })
      }
  },
  whole: {
    atop(it, b, w, t, age) {
      if (age < after) return
      const flow = w.reduced ? 0 : t
      const far = Math.min(1, (age - after) / 0.9) ** 2
      // The lip of the tank it all comes from.
      b.d(ink, 8150, deck - 4, 90, 9)
      b.d(iron.dark, 8151, deck - 3, 88, 7)
      b.d(iron.light, 8151, deck - 3, 88, 1)
      for (const [left, right] of falls) {
        const low = ground((left + right) / 2) + 3
        fall(b, left, right, deck + 4, R(deck + 4 + (low - deck) * far), flow)
        if (far === 1) foam(b, (left + right) / 2, low, 34, flow)
      }
      if (far < 1) return
      rill(b, drain, 8238, (x) => ground(x) + 4, 6, -flow)
      // It is gone again between two stones, and nobody has asked where to.
      for (const [x, r] of [
        [drain - 5, 6],
        [drain + 6, 4],
      ])
        b.rock(x, ground(x) + 4, r, r, [ink, iron.dark, iron.face, iron.light])
    },
  },
})

const raft = art.sprite(48, 20, (b) => {
  for (let u = 2; u < 46; u += 6) {
    b.disk(ink, u + 3, 8, 4, 4)
    b.disk(wood.face, u + 3, 8, 3, 3)
    b.d(wood.light, u + 1, 6, 4, 1)
  }
  b.d(ink, 1, 3, 46, 5)
  b.d(wood.face, 2, 4, 44, 3)
  b.d('#ffcc87', 2, 4, 44, 1)
  for (const u of [8, 38]) b.d('#c8434f', u, 3, 3, 8)
})
const spring = lift({
  soil: 'teal',
  w: 44,
  h: 20,
  bore: null,
  seat: { y: 5 },
  deck: { half: 21, up: 5 },
  pull: 0,
  brisk: 1.15,
  bare: true,
  run: 'pour',
  stride: 240,
  word: (_, which) => (which ? prompts.down : prompts.ride),
  track: () => {},
  step(it, w) {
    it.dy = w.reduced ? 0 : Math.sin(w.time * 2.4) * 1.5
  },
  paint(it, b, w, t) {
    const flow = w.reduced ? 0 : t
    const [x, y] = [R(it.x), R(it.y)]
    const low = foot + 3
    if (low - y > 12) {
      fall(b, x - 13, x + 13, y + 4, low, -flow)
      foam(b, x, y + 8, 44, flow)
    }
    foam(b, x, low, 40, flow + 1)
    raft(b.ctx, x, y + 9)
  },
})

export const still = [
  foremost('still', { after: 'road/ice', tones: ['#2e4263', '#a4ccea'] }),
  cascade,
  birds('still', middle, -420),
  afterwards('still', [
    spring({ id: 'raft', x: middle, y: foot, free: true, to: { trail: 'Star Rail', x: middle } }),
  ]),
]
