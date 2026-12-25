import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { write } from '../../kit/text/write.js'
import { prints } from '../texts.js'

const R = Math.round

const fruit = [
  ['#7a3f6b', '#b56a93'],
  ['#7a3f6b', '#b56a93'],
  ['#b98a3a', '#ffe08a'],
]
const jars = still(80, 40, (b) => {
  for (const [n, name] of prints.pantryJars.entries()) {
    const u = 4 + 25 * n
    const [deep, light] = fruit[n]
    // Jars of the size of somebody's appetite, tied up with cloth.
    b.d(ink, u, 5, 22, 20)
    b.d(ink, u + 1, 4, 20, 1)
    b.d('#65818b', u + 1, 5, 20, 19)
    b.d(deep, u + 2, 9, 18, 15)
    for (const [a, c] of [
      [3, 10],
      [9, 9],
      [14, 11],
      [6, 15],
      [12, 16],
      [3, 19],
      [9, 20],
      [15, 19],
    ]) {
      // prettier-ignore
      b.disk(light, u + a + 2, c + 1, 2, 2)
      b.d(deep, u + a + 3, c + 2, 2, 1)
    }
    b.d('#dff7ee', u + 2, 7, 1, 12)
    b.d(ink, u, 0, 22, 6)
    b.d(n % 2 ? '#dfeee0' : '#d9655a', u + 1, 1, 20, 4)
    b.d(n % 2 ? '#d9655a' : '#fff3bb', u + 1, 2, 20, 1)
    b.d(ink, u - 1, 27, 24, 11)
    b.d('#fff3bb', u, 28, 22, 9)
    write(b, name, u + 11, 30, { font: 'small', align: 'center', color: '#4a2c3a' })
  }
  b.d(ink, 0, 24, 80, 4)
  b.d('#a65d4a', 1, 25, 78, 2)
  b.d('#ffcc87', 1, 25, 78, 1)
})

/** Plums, plums and pears: the only labels in this land that say what is behind them. */
export const preserves = (more = {}) => ({
  kind: { layer: -2, paint: (it, b) => jars(b.ctx, it.x, it.y) },
  w: 80,
  h: 40,
  free: true,
  ...more,
})

const leaf = still(34, 54, (b) => {
  // A cupboard in the wall, its frame, and one peg with one boot.
  b.d(ink, 0, 0, 34, 54)
  b.d('#7b4442', 1, 1, 32, 53)
  b.d('#d08a5c', 1, 1, 32, 1)
  b.d(ink, 4, 4, 26, 50)
  b.d('#241a33', 5, 5, 24, 49)
  b.d('#d08a5c', 16, 14, 3, 5)
  b.d(ink, 14, 18, 8, 13)
  b.d(ink, 14, 27, 13, 7)
  b.d('#4a9392', 15, 19, 6, 12)
  b.d('#4a9392', 15, 28, 11, 4)
  b.d('#99e3ca', 15, 19, 6, 1)
  b.d('#33595f', 15, 32, 11, 1)
})
const plank = (b, x, y, w) => {
  b.d(ink, x - w, y - 50, w, 50)
  b.d('#a65d4a', x - w + 1, y - 49, w - 2, 48)
  b.d('#ffcc87', x - w + 1, y - 49, 1, 48)
  for (let u = 8; u < w - 2; u += 7) b.d('#7b4442', x - w + u, y - 49, 1, 48)
  for (const v of [40, 12]) b.d('#7b4442', x - w + 1, y - v, w - 2, 3)
  b.d(ink, x - w + 3, y - 27, 3, 4)
  b.d('#ffcf6d', x - w + 3, y - 27, 2, 2)
}

const cupboardKind = {
  layer: -2,
  start(it) {
    it.wide = 1
  },
  step(it, w, dt) {
    // The stone holds it open. Without one it falls to, slowly, as it has wanted to for years.
    const held = w.awake.some((one) => one.name === it.stop && Math.abs(one.x - one.homeX) < 12 && Math.abs(one.y - one.homeY) < 6 && one !== w.carried) // prettier-ignore
    const was = it.wide
    it.wide = Math.max(0, Math.min(1, was + (held ? dt : -dt / 1.6)))
    if (was > 0 && !it.wide) w.call('thud', it.x, it.y - 20, it, 180)
    if (was === 1 && it.wide < 1) w.call('creak', it.x, it.y - 20, it, 160)
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    leaf(b.ctx, x, y)
    // It hangs on the right. Open it stands out into the room and one sees its edge, shut it covers the frame.
    const open = it.wide
    if (open > 0.5) return plankOut(b, x + 13, y, R(4 + 26 * (open - 0.5)))
    plank(b, x + 13, y, R(26 - 40 * open))
  },
}
const plankOut = (b, x, y, w) => {
  b.d(ink, x, y - 50, w, 52)
  b.d('#7b4442', x + 1, y - 49, w - 2, 50)
  b.d('#a65d4a', x + w - 3, y - 49, 2, 50)
  for (let u = 6; u < w - 3; u += 6) b.d('#4a2c3a', x + u, y - 49, 1, 50)
}

/** A cupboard with one boot in it. `stop` is the name of the load that keeps its door from falling to. */
export const cupboard = ({ stop, ...more }) => ({ kind: cupboardKind, stop, w: 34, h: 54, ...more })
