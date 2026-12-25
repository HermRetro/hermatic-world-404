import { cream, ink, peach } from '../../../art/brush.js'
import { load } from '../../kit/parts/loads/load.js'

// A sample of earth on its way to somebody: a molehill in a crate, two hundred yards over the nearest ground. The
// sample is what is under the crate.
const crate = (b, w, h) => {
  const { d, disk } = b
  disk(ink, w / 2, h - 13, 9, 8)
  disk('#7c4650', w / 2, h - 13, 8, 7)
  disk('#a5643c', w / 2 - 2, h - 16, 4, 3)
  for (const x of [5, 12, 17]) d('#4b2a3d', x, h - 14 - (x % 3), 2, 1)
  // One blade of grass has come along.
  d('#6fa08a', w / 2 + 3, h - 24, 1, 6)
  d(ink, 0, h - 12, w, 12)
  d('#a85c50', 1, h - 11, w - 2, 10)
  for (const y of [h - 11, h - 6]) d('#d4825f', 1, y, w - 2, 1)
  for (const x of [2, w - 5]) {
    d('#7c4650', x, h - 11, 3, 10)
    d(peach, x + 1, h - 9, 1, 1)
  }
}

export const molehill = (more = {}) =>
  load({ name: 'molehill', w: 22, h: 22, weight: 2, paint: crate, seat: 12, ...more })

const trap = {
  layer: -1,
  start(it, w) {
    it.shown = !!w.on(it.land, it.sets)
    it.crate = null
  },
  step(it, w) {
    if (it.shown) return
    it.crate ??= it.land.things.find((one) => one.name === 'molehill')
    if (!it.crate || (Math.abs(it.crate.x - it.x) < 21 && w.carried !== it.crate)) return
    it.shown = true
    w.set(it.land, it.sets, true, true)
    w.noise('creak', it.x, it.y)
    w.puff({ x: it.x, y: it.y, vy: -22, spread: 24, count: 8, colors: ['#7c4650', '#a5643c'] })
  },
  paint(it, { d }) {
    if (!it.shown) return
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    // A square of floor that has been cut out and folded back, and a hole just one square deep.
    d(ink, x - 9, y - 1, 18, 17)
    d('#21162a', x - 8, y, 16, 15)
    d('#7c4650', x - 8, y + 11, 16, 4)
    d('#a5643c', x - 6, y + 10, 9, 2)
    d(ink, x + 8, y - 15, 5, 16)
    d('#d4825f', x + 9, y - 14, 3, 14)
    d(cream, x + 9, y - 14, 1, 14)
    d('#ffcc87', x + 7, y - 2, 3, 2)
  },
}

/** What lies open once the crate has been moved off it; `sets` is kept. */
export const trapdoor = (more = {}) => ({
  kind: trap,
  id: 'trapdoor',
  sets: 'sample',
  era: 'now',
  w: 16,
  h: 16,
  free: true,
  ...more,
})
