import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { trinket } from '../parts/trinket.js'
import { there } from './plughole.js'
import { brass, cream, glass, plum, rose } from './tones.js'

// A place to sit under the world, and a pond in it that goes through.
const R = Math.round
const S = Math.sin

const boat = [
  '.......#.......',
  '......###......',
  '.....#####.....',
  '....#######....',
  '#.#########.#..',
  '.#oooooooooo#..',
  '..#oooooooo#...',
  '...########....',
]
const sail = { '#': cream, o: glass[3] }
const way = 4.6

const paper = {
  layer: 6,
  reach: 14,
  start: (it) => Object.assign(it, { side: 1, below: false, run: null, x: it.homeX + it.far }),
  both: true,
  prompt: () => 'Blow',
  use(it, w) {
    if (it.run === null) it.run = 0
    w.noise('puff', it.x, it.y)
    return 'use'
  },
  step(it, w, dt) {
    if (it.run === null) return
    const before = it.run
    it.run += dt / way
    // In the middle of the pond it goes under with all hands, and comes up on the other side of the water.
    if (before < 0.5 && it.run >= 0.5) {
      it.below = !it.below
      w.noise('plip', it.x, it.y)
    }
    if (it.run >= 1) {
      it.run = null
      it.side = -it.side
    }
    const u = it.run ?? 0
    it.x = it.homeX + it.side * it.far * Math.cos(u * Math.PI)
    it.y = it.below ? it.skins[1] + 8 : it.skins[0]
  },
  paint(it, b, w, t) {
    const [x, bob] = [R(it.x), w.reduced ? 0 : R(0.8 * S(t * 1.6))]
    // Near the middle it is deep in the water already.
    const deep = it.run === null ? 0 : Math.max(0, 1 - Math.abs(it.run - 0.5) * 9)
    const shown = R(8 * (1 - deep))
    for (let j = 0; j < shown; j++)
      for (const [i, sign] of [...boat[j]].entries())
        if (sail[sign]) {
          const v = 8 - j + bob - R(8 * deep)
          b.d(sail[sign], x - 7 + i, it.below ? it.skins[1] + v - 1 : it.skins[0] - v, 1, 1)
        }
  },
}
/** A paper boat on a pond from column `from` to `to`; `rows` are its first row and the first below it. */
const afloat = ({ land, from, to, rows }) => {
  const skins = rows.map((row) => land.at[1] + row * size)
  return {
    id: 'paper-boat',
    kind: paper,
    x: land.at[0] + ((from + to + 1) / 2) * size,
    y: skins[0],
    skins,
    far: ((to - from) / 2) * size - 2,
    w: 15,
    h: 9,
  }
}

/** Wood for the fire, sorted by somebody with time. */
const logs = {
  wide: 34,
  tall: 18,
  lasts: 1.9,
  prompt: 'Knock',
  sound: 'hollow',
  stands(p) {
    for (const [x, y] of [
      [1, 0],
      [12, 0],
      [23, 0],
      [6, 8],
      [18, 8],
    ]) {
      // Bark, a pale ring within it, and the heart.
      p(ink, x + 1, y + 1, 9, 8)
      p(ink, x + 3, y, 5, 10)
      p(ink, x, y + 3, 11, 4)
      p(plum[2], x + 2, y + 2, 7, 6)
      p(plum[2], x + 1, y + 3, 9, 4)
      p(plum[2], x + 3, y + 1, 5, 8)
      p(brass[1], x + 3, y + 2, 5, 6)
      p(brass[1], x + 2, y + 3, 7, 4)
      p(plum[2], x + 4, y + 4, 3, 2)
      p(brass[2], x + 4, y + 7, 3, 1)
    }
  },
  moves(p, { u, it }) {
    if (u === null) return
    // One of them is a front door. Its owner comes out, looks who it was, and shuts it.
    const x = [28, 17, 6][it.times % 3]
    const y = 5
    const out = R(8 * there(u))
    p(ink, x - 3, y - 3, 7, 7)
    p(rose[2], x - 2, y - 2, 5, 4)
    if (out < 3) return
    p(rose[3], x - 1, y - 2, 4, out)
    p(ink, x - 1, y + out - 4, 1, 1)
    p(ink, x + 2, y + out - 4, 1, 1)
  },
}
const land = { at: [1200, 2564] }
export const isle = [
  afloat({ land, from: 13, to: 19, rows: [43, 47] }),
  trinket({ id: 'logs', col: 11, floor: 43, ...logs }),
]
