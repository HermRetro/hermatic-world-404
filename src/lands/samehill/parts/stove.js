import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { embers, flame, spread } from '../../kit/parts/fire/flames.js'
import { touched } from '../puzzles/answer.js'

// The stove in the room under the hill, always with a kettle on it. It gives fire and tea to whoever brings
// something to take them away in. Its pipe is the one that stands in the grass.
const R = Math.round
const ink = '#0e1226'
const [iron, lit, dark] = ['#34405f', '#4d6078', '#22294a']
const [wide, high] = [26, 30]

const body = still(40, 112, ({ d, disk }, w, h) => {
  const [x, y] = [w / 2, h]
  // The pipe goes up into the ceiling and comes out beside the bench.
  d(ink, x + 1, 0, 8, h - 26)
  d(iron, x + 2, 0, 6, h - 26)
  d(lit, x + 2, 0, 2, h - 26)
  for (const v of [18, 52]) {
    d(ink, x, v, 10, 4)
    d(lit, x + 1, v + 1, 8, 1)
  }
  for (const u of [-10, 7]) d(ink, x + u, y - 4, 4, 4)
  d(ink, x - 13, y - 25, 26, 22)
  d(iron, x - 12, y - 24, 24, 20)
  d(lit, x - 12, y - 24, 24, 2)
  d(dark, x - 12, y - 7, 24, 3)
  d(ink, x - 15, y - 28, 30, 4)
  d(lit, x - 14, y - 27, 28, 1)
  // The door with its little window.
  d(ink, x - 8, y - 20, 15, 12)
  d(dark, x - 7, y - 19, 13, 10)
  d(lit, x + 7, y - 15, 2, 3)
  // The kettle.
  d(ink, x - 11, y - 38, 15, 11)
  d('#9f514b', x - 10, y - 37, 13, 9)
  d('#c57351', x - 10, y - 37, 4, 8)
  d('#ed965b', x - 9, y - 36, 1, 4)
  d(ink, x - 6, y - 41, 5, 4)
  d('#c57351', x - 5, y - 40, 3, 2)
  d(ink, x - 15, y - 36, 5, 4)
  d('#9f514b', x - 14, y - 35, 4, 2)
  d(ink, x + 3, y - 41, 3, 2)
  d(ink, x + 5, y - 40, 2, 9)
  d(ink, x + 2, y - 33, 4, 2)
  disk('#5c2f3f', x - 4, y - 28, 5, 0)
})

const tea = ['#9f514b', '#c57351', '#ffcc87']
const kind = {
  always: true,
  layer: -1,
  reach: 10,
  start: (it) => (it.poured = -9),
  step(it, w) {
    if (w.ticks % 20 === 0) spread(w, it.x, it.y - 12, 6, it)
    // As long as nobody knows of the room, nothing of it is seen through the hill.
    if (!w.on(it.land, 'door')) return
    // The kettle sees an empty cup come in.
    const { carried, hero } = w
    const near = Math.abs(hero.x - it.x) < 210 && Math.abs(hero.y - it.y) < 60
    const calls = near && carried?.what === 'cup' && carried.full < 3
    if (calls && w.ticks % 180 === 0) w.call('hiss', it.x - 14, it.y - 36, it, 130)
    if (w.ticks % (calls ? 12 : 40) || w.reduced) return
    w.puff({
      x: it.x - 15,
      y: it.y - 36,
      vx: calls ? -14 : -8,
      vy: calls ? -30 : -16,
      spread: 5,
      count: 2,
      life: 1.1,
      size: calls ? 2 : 1,
      colors: ['#bccbd6', '#8ea3bd'],
    })
  },
  prompt: (it, w) => (w.gear.tools.stick.left < 9 ? 'Take fire' : null),
  wants(it, w, load) {
    if (load.what === 'cup') return load.full < 3 ? 'Fill' : null
    return load.kind.kindle && !load.lit ? 'Light' : null
  },
  use(it, w) {
    const { carried } = w
    if (carried?.what === 'cup') {
      it.poured = w.time
      carried.full = 3
      w.noise('pour', it.x, it.y - 30)
      w.puff({ x: carried.x, y: carried.y - 10, vy: -24, spread: 10, count: 6, colors: tea })
      return 'operate'
    }
    if (carried) carried.kind.kindle(carried, w, it.x, it.y)
    else w.gear.tools.stick.take()
    touched(it.land, w, it)
    return 'light'
  },
  light: (it) => ({ x: it.x, y: it.y - 13, radius: 76, hot: true }),
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    body(b.ctx, x, y + 1)
    // Fire behind the pane, in bars.
    const glow = w.reduced ? 0 : Math.sin(t * 5) + Math.sin(t * 8.3)
    b.d(embers[1] ?? '#ed965b', x - 5, y - 16, 9, 6)
    flame(b, x, y - 10, 0.36, w.reduced ? 0 : t)
    for (const u of [-3, 1]) b.d(ink, x + u, y - 18, 1, 9)
    emit(b.ctx, x, y - 13, 76 + 2 * glow, undefined, 1)
    emit(b.ctx, x, y - 34, 40, undefined, 0.4)
  },
}

export const stove = { kind, id: 'stove', w: wide, h: high }
