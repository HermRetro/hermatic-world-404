import { ink } from '../../../art/brush.js'
import { glass as pane } from '../look/garden.js'
import { trinket } from '../parts/trinket.js'
import { duckTones, floating } from '../parts/ducks.js'
import { there } from './plughole.js'
import { brass, cream, glass, rose } from './tones.js'

// Between the falls and the hatch people take off what they do not want to get wet.
const R = Math.round
const S = Math.sin

function clog(p, x, y, tone, lit) {
  p(ink, x, y, 11, 5)
  p(ink, x + 1, y + 5, 6, 2)
  p(tone, x + 1, y + 1, 9, 2)
  p(tone, x + 1, y + 3, 5, 3)
  p(lit, x + 6, y + 3, 4, 1)
}
const tones = [
  [rose[1], rose[3]],
  [glass[1], glass[3]],
  [brass[1], brass[3]],
]
const spots = [
  [3, 4],
  [31, 4],
  [3, 18],
]
/** Wooden shoes, two boards of them. One pair is always about to leave. */
const shoes = {
  wide: 46,
  tall: 30,
  reach: 1,
  lasts: 2.4,
  prompt: 'Knock',
  sound: 'wood',
  stands(p) {
    for (const y of [1, 15]) {
      p(ink, 0, y, 46, 4)
      p(brass[1], 1, y + 1, 44, 2)
      p(brass[2], 1, y + 2, 44, 1)
    }
    for (const x of [1, 42]) {
      p(ink, x - 1, 0, 5, 29)
      p(brass[1], x, 0, 3, 28)
    }
  },
  each(it, w) {
    if (w.time - it.touched > 1.5 || w.time - it.touched < 0) return
    const step = Math.floor((w.time - it.touched) * 6)
    if (step !== it.stepped) w.noise('wood', it.x, it.y, { volume: 0.5 })
    it.stepped = step
  },
  moves(p, { u, it }) {
    const goes = it.times % spots.length
    for (const [n, [x, y]] of spots.entries()) {
      const [tone, lit] = tones[n % 3]
      if (n !== goes || u === null) {
        clog(p, x, y, tone, lit)
        continue
      }
      // Left, right, left, to the other end of the board and back.
      const far = R(12 * S(u * Math.PI)) * (x > 20 ? -1 : 1)
      const step = R(u * 14) % 2
      clog(p, x + far, y + (step ? 2 : 0), tone, lit)
    }
  },
}

/** A robe on a stand, and somebody in its pocket. */
const robe = {
  wide: 24,
  tall: 46,
  lasts: 1.6,
  prompt: 'Search',
  sound: 'quack',
  stands(p) {
    p(ink, 5, 0, 14, 3)
    p(brass[1], 6, 1, 12, 1)
    p(ink, 10, 0, 4, 46)
    p(brass[1], 11, 1, 2, 44)
    p(ink, 6, 41, 12, 3)
    for (let v = 0; v < 33; v++) {
      const half = v > 27 ? 8 - (v - 27) : R(9 - v * 0.05)
      p(ink, 12 - half - 1, 8 + v, 2 * half + 2, 1)
      p(glass[3], 12 - half, 8 + v, 2 * half, 1)
      p(glass[2], 12 + half - 4, 8 + v, 4, 1)
    }
    p(ink, 12, 9, 1, 30)
    for (const v of [9, 11]) p(rose[2], 3, v, 18, 1)
    // The belt, and the pocket.
    p(rose[1], 3, 24, 18, 2)
    p(rose[1], 9, 17, 2, 8)
    p(ink, 14, 15, 7, 7)
    p(glass[3], 15, 16, 5, 5)
  },
  moves(p, { u }) {
    if (u === null) return
    const up = R(7 * there(u, 0.18))
    for (const [j, row] of floating.slice(0, 5).entries())
      for (const [i, sign] of [...row.slice(7, 14)].entries())
        if (duckTones[sign] && 5 - j <= up) p(duckTones[sign], 14 + i, 20 + up - j, 1, 1)
  },
}

/** Left on the floor of the garden, where it is of use to nobody but the plants over it. */
const can = {
  wide: 24,
  tall: 18,
  lasts: 2,
  reach: 4,
  touchedBy: { bobbin: true },
  before: 12,
  prompt: 'Tip',
  sound: ['drip', 'pour'],
  stands(p) {
    p(ink, 6, 0, 13, 12)
    p(glass[1], 7, 1, 11, 10)
    p(glass[2], 7, 1, 3, 10)
    p(glass[3], 7, 10, 11, 1)
    p(ink, 18, 4, 3, 3)
    p(ink, 19, 6, 3, 3)
    p(ink, 20, 8, 4, 4)
    p(glass[3], 21, 10, 2, 1)
    for (const [x, y, w, h] of [
      [4, 4, 2, 9],
      [5, 13, 9, 2],
      [13, 11, 2, 3],
    ])
      p(ink, x, y, w, h)
  },
  moves(p, { u }) {
    if (u === null) return
    // Poured out here, water goes up and waters the pots.
    for (let n = 0; n < 9; n++) {
      const v = u * 1.7 - n * 0.09
      if (v <= 0 || v >= 1) continue
      p(n % 3 ? glass[2] : cream, 23 + R(5 * S(n * 2.4) * v), 12 + R(43 * v * v), 1, 3)
    }
  },
}

// Two rings on the inside of the pane, as on water.
function rings(p, { u }) {
  if (u === null) return
  for (const far of [0, 0.3]) {
    const r = (u - far) * 26
    if (r < 2 || r > 17) continue
    for (let n = 0; n < 40; n++) {
      const a = (n * Math.PI) / 20
      p(glass[3], pane.wide / 2 + R(1.55 * r * Math.cos(a)), pane.tall / 2 + R(r * S(a)), 2, 1)
    }
  }
}

export const falls = [
  trinket({ id: 'robe', col: 106.75, floor: 14, reach: 3, ...robe }),
  trinket({ id: 'shoes', col: 104, floor: 14, ...shoes }),
  trinket({ id: 'watering-can', col: 110.625, floor: 5, ...can }),
  // Whoever is behind the glass is looked at in `look/garden.js`. Here it is only tapped.
  trinket({
    id: 'glass-tapped',
    ...pane,
    free: true,
    reach: 2,
    touchedBy: { fork: true },
    lasts: 1.2,
    layer: 0,
    prompt: 'Tap',
    sound: 'glass-tap',
    moves: rings,
  }),
]
