import { cream, ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'

// The boots before compartment 2. Whoever wears them snores behind the curtain and has never been seen; in the
// left one somebody has moved in, and there is always a little fog about it.
const R = Math.round

const pair = still(46, 26, ({ d }, w, h) => {
  for (const [x, tone, light] of /** @type {[number, string, string][]} */ ([
    [3, '#7c4650', '#d4825f'],
    [24, '#5c344a', '#a85c50'],
  ])) {
    d(ink, x, 1, 12, h - 1)
    d(tone, x + 1, 3, 10, h - 5)
    d(light, x + 1, 3, 2, h - 9)
    d(ink, x + 2, 1, 8, 2)
    d(ink, x + 8, h - 10, 12, 10)
    d(tone, x + 8, h - 9, 11, 6)
    d(light, x + 11, h - 9, 6, 1)
    d(ink, x, h - 3, 20, 3)
    for (let y = 7; y < h - 9; y += 4) d(cream, x + 7, y, 3, 1)
  }
})

const inside = (w) => !w.found.has('square:sleeper-3')

const kind = {
  layer: 0,
  start: (it) => (it.puffs = 0),
  step(it, w, dt) {
    it.puffs -= dt
    if (it.puffs > 0 || !inside(w) || w.reduced) return
    it.puffs = 0.7
    w.puff({
      x: it.x - 14,
      y: it.y - 26,
      vy: -9,
      spread: 12,
      count: 2,
      life: 1.8,
      colors: ['#8f8ab0', '#a9a2c0', '#6f6a96'],
    })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    if (inside(w)) {
      // What does not fit into it lies over its edge.
      for (const [u, v, r] of [
        [-20, 26, 4],
        [-13, 29, 6],
        [-6, 26, 4],
      ])
        b.disk('#6f6a96', x + u, y - v, r, r - 1)
      b.d('#a9a2c0', x - 17, y - 33, 7, 1)
    }
    pair(b.ctx, x, y)
  },
}

export const boots = (more = {}) => ({
  kind,
  id: 'boots',
  era: 'now',
  w: 46,
  h: 26,
  free: true,
  ...more,
})

/** Whether the fog out of the left boot has come along. */
export const withFog = (w) =>
  [...w.company].some((one) => one.art === 'sleeper-3') || w.carried?.art === 'sleeper-3'
