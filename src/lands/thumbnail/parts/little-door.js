import { ink, peach, cream } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { waitFor, watchGap } from './crossing.js'

// The small wooden door at the end of a low way through the rock. It has never been locked. In the dark it is
// only too small to be there, and nothing of it is left but a glint on its knob.
const R = Math.round
const wood = ['#5a3540', '#8a4d45', '#b0653f', '#d99a5e']

// Swung open, flat against the rock beside the way.
const leaf = still(22, 34, ({ d }) => {
  const rows = [6, 10, 13, 15, 16, 17, 18]
  const wide = (v) => 2 * Math.floor((rows[v] ?? 18) / 2)
  for (let v = 0; v < 33; v++) {
    const n = wide(v)
    d(ink, 10 - n / 2, v + 1, n + 2)
  }
  d(ink, 9, 0, 4)
  for (let v = 1; v < 32; v++) {
    const n = wide(v) - 2
    const x = 11 - n / 2
    d(wood[1], x, v + 1, n)
    for (const u of [5, 11, 16]) if (u >= x && u < x + n) d(wood[0], u, v + 1)
    d(wood[2], x, v + 1, 1)
    if (v < 7) d(wood[3], x, v + 1, 2)
  }
  for (const v of [9, 25]) {
    d(ink, 2, v, 18, 4)
    d('#4f5a72', 3, v + 1, 16, 2)
    d('#8da0c0', 3, v + 1, 10, 1)
  }
})

// Boards round the mouth, a little askew.
const frame = still(20, 40, ({ d }) => {
  d(ink, 2, 0, 16, 6)
  d(wood[2], 3, 1, 14, 4)
  d(wood[3], 3, 1, 14, 1)
  d(ink, 1, 36, 18, 4)
  d(wood[1], 2, 37, 16, 3)
  d(wood[3], 2, 37, 16, 1)
})

const kind = {
  layer: -3,
  start: waitFor,
  step: watchGap,
  paint(it, b, w, t) {
    const y = R(it.y)
    const seen = (x, y) => w.plane.pageAt(x, y - 16) === 'now'
    for (const [side, x] of [
      [-1, R(it.x) - it.w / 2],
      [1, R(it.x) + it.w / 2],
    ]) {
      const sharp = seen(x - side * 8, y)
      const open = sharp && seen(x + side * 14, y)
      const knob = [x + side * (open ? 21 : 3), y - 15]
      if (sharp) frame(b.ctx, x - side * 6, y + 4)
      // What it is hung on is too coarse to be seen, and so is the leaf.
      if (sharp && !open) continue
      if (open) {
        leaf(b.ctx, x + side * 14, y)
        b.d(ink, knob[0] - 2, knob[1] - 2, 5, 5)
        b.d('#c98446', knob[0] - 1, knob[1] - 1, 3, 3)
      }
      // Where many hands have been the brass is bright.
      const often = w.kept(it) ? 2.6 : 4.2
      const glints = w.reduced || (t - it.x) % often < 0.5
      if (sharp) {
        if (glints) b.d(cream, knob[0] - 1, knob[1] - 1)
        continue
      }
      // Without light it is all there is of the door, so it has to be seen.
      b.d(peach, knob[0] - 2, knob[1] - 2, 3, 3)
      if (!glints) continue
      b.d(cream, knob[0] - 5, knob[1] - 1, 9, 1)
      b.d(cream, knob[0] - 1, knob[1] - 5, 1, 9)
    }
    if (it.trail && w.kept(it)) silver(it, b, w, t)
  },
}

// The snail has come through here for years. Whoever knows that sees its track, also in the dark.
function silver(it, b, w, t) {
  const from = R(it.x) - it.w / 2 - 20
  for (let u = 0; u < it.w + 40; u += 4) {
    const bright = !w.reduced && Math.floor(t * 9) % 40 === (u / 4) % 40
    b.d(bright ? cream : '#6fb6bd', from + u, R(it.y) - 1 - ((u / 4) % 3 ? 0 : 1), 3, 1)
  }
}

/**
 * Set down in the first square of the way, on its floor. `long` squares it is, `gap` the same in columns and
 * rows of the land: `[left, top, right, bottom]`. `trail` leaves a silver track once she has been through.
 */
export const littleDoor = ({ long, ...more }) => ({
  kind,
  w: long * 16,
  h: 32,
  dx: (long - 1) * 8,
  free: true,
  ...more,
})
