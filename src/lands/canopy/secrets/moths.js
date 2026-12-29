import { cream, ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { speck } from '../../kit/paint/raster.js'
import { done } from '../../kit/parts/finds/done.js'
import { toy } from '../../kit/parts/toy.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'

// Moths asleep on the inside of Old Hollow, and together they have the shape of one. It has a hole in it, just where
// the wood has one. The tune of the ruins is warm enough to get them up.
const R = Math.round
const S = Math.sin

/** Where they sit: feelers, two wings above, two below, and the hole in the right one. */
const shape = [
  '...#.......#...',
  '....#.....#....',
  '#####.#.#.#####',
  '######.#.######',
  '#######.###..##',
  '.######.##...#.',
  '..#####.###.##.',
  '...####.#####..',
  '..#####.#####..',
  '..####...####..',
  '...##.....##...',
]
const seats = []
for (const [v, row] of shape.entries())
  for (const [u, one] of [...row].entries())
    if (one === '#') seats.push([(u - 7) * 7 + (speck(u, v, 77) > 0.5 ? 1 : 0), (v - 5) * 6])

function moth({ d }, x, y, n, shut) {
  d(ink, x - 1, y - 1, 3, 4)
  if (shut) return d('#e6d3bd', x, y - 3, 1, 4)
  d('#a97a78', x - 3, y - 1, 7, 2)
  d(n % 3 ? '#c5b6b1' : '#ffcc87', x - 3, y - 2, 2, 2)
  d(n % 3 ? '#c5b6b1' : '#ffcc87', x + 2, y - 2, 2, 2)
  d('#603449', x, y - 1, 1, 3)
}

const sleepers = {
  layer: 3,
  start: (it) => (it.up = 0),
  hear(it, w, { name }) {
    if(w.kept(it))return
    if(name==='fork-hum') {
      it.warm=w.time+1.6
      w.noise('tune:ember',it.x,it.y,{notes:2,soft:true})
    }
    if (name !== 'tune:ember') return
    done(w, it, { x: it.x + it.crack[0], y: it.y + it.crack[1], sets: 'moths' })
    w.noise('moth', it.x, it.y)
    w.glance(it.x + it.crack[0], it.y, 1.6)
  },
  step(it, w, dt) {
    // A wrong hum opens a thin seam. Only the whole tune moves
    // the cloud of wings to the amber cell.
    const goal = w.kept(it) ? 1 : it.warm > w.time ? 0.22 : 0
    it.up = w.reduced ? goal : it.up+Math.min(dt*0.45,Math.max(-dt*0.45,goal-it.up))
  },
  light: (it) =>
    it.up > 0.5 ? { x: it.x + it.crack[0], y: it.y + it.crack[1], radius: 84 * it.up } : null,
  paint(it, b, w, t) {
    const [x, y, u] = [R(it.x), R(it.y), it.up]
    const slow = w.reduced ? 1 : t
    if (u > 0.4) emit(b.ctx, x + it.crack[0], y + it.crack[1], 50 * u, '#ffbe74', 0.8 * u)
    for (const [n, [p, q]] of seats.entries()) {
      const a = slow * (1.1 + speck(n, 5, 77)) + n * 2.4
      const far = 5 + 9 * speck(n, 6, 77)
      const X = p + (it.crack[0] + Math.cos(a) * far - p) * u
      const Y = q + (it.crack[1] + S(a * 1.3) * far * 0.8 - q) * u + 6 * S(u * Math.PI) * S(n)
      // Now and then one of the sleepers opens and shuts its wings.
      const stirs = !w.reduced && (u > 0 ? Math.floor(t * 9 + n) % 2 : (t + n * 1.7) % 11 < 0.25)
      moth(b, R(x + X), R(y + Y), n, stirs)
    }
  },
}

// Behind the crack: a cell of resin with a window of it. In the amber hangs a square of summer, and one bee in there
// has not heard of autumn.
const cell = toy({
  id: 'amber',
  w: 28,
  h: 44,
  layer: -1,
  word: prompts.tap,
  lasts: 2.4,
  does: (it, w) => void w.noise('bee', it.x, it.y - 24, { volume: 0.7 }),
  paint(b, x, y, u, it, t) {
    const top = y - 42
    b.d(ink, x - 15, top, 30, 42)
    b.d('#a5643c', x - 14, top + 1, 28, 40)
    b.d('#efa855', x - 12, top + 3, 24, 34)
    b.d('#ffcc87', x - 12, top + 3, 14, 20)
    b.d('#ffe59a', x - 11, top + 4, 5, 9)
    for (const [p, v, tall] of [[-13, 36, 5], [-6, 39, 3], [8, 37, 5]]) b.d('#efa855', x + p, top + v, 3, tall)
    // The square: noon, grass, one flower.
    b.d('#7cc3c9', x - 7, top + 11, 15, 9)
    b.d('#8fae62', x - 7, top + 20, 15, 5)
    b.d('#fff3bb', x + 3, top + 12, 3, 3)
    b.d('#c2453f', x - 4, top + 18, 3, 2)
    b.d('#4d7a56', x - 3, top + 20, 1, 3)
    const a = t * (u ? 9 : 1.6)
    const far = u ? 6 : 4
    const [p, q] = [x + R(Math.cos(a) * far), top + 16 + R(S(a * 2) * 3)]
    b.d(ink, p - 1, q, 4, 2)
    b.d('#ffcc87', p, q, 1, 2)
    b.d(cream, p, q - 1, 2, 1)
    emit(b.ctx, x, top + 18, 34, '#ffbe74', 0.6)
  },
}) // prettier-ignore

export const mothWall = [
  at(52, 43, { kind: sleepers, id: 'moths', free: true, crack: [60, 0], w: 108, h: 70, dx: -8, dy: -2 }),
  at(58, 44, { ...cell, dx: -7 }),
].flat()
