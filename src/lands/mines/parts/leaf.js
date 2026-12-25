import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { sprite } from '../../kit/parts/rides/art.js'
import { drift } from '../../kit/paint/raster.js'

// A crystal that grows in the wall like a closed book. The voice of the middle stones opens it: two flat
// blades, solid from above, that she can jump up through. Four seconds later it folds and lets her down.
const [dark, mid, light, tip] = ['#17415c', '#2f7f97', '#4fb8c9', '#d8fbff']
const stays = 4
const R = Math.round

const blade = sprite(32, 16, ({ d }) => {
  for (let n = 0; n < 9; n++) {
    const inset = n < 5 ? 0 : (n - 4) * 3
    d(ink, inset, n, 32 - 2 * inset, 1)
    if (n && n < 8) d(n < 4 ? mid : dark, inset + 1, n, 30 - 2 * inset, 1)
  }
  d(tip, 0, 0, 32, 1)
  d(light, 1, 1, 14, 2)
  d(light, 18, 1, 9, 1)
  d(ink, 15, 1, 2, 7)
})
const bud = sprite(10, 16, ({ d }) => {
  for (let n = 0; n < 16; n++) {
    const half = Math.min(4, 1 + n / 2, (16 - n) / 1.6)
    d(ink, 5 - half - 1, n, 2 * half + 2)
    d(dark, 5 - half, n, 2 * half)
    d(mid, 5 - half, n, half)
  }
  d(light, 3, 5, 1, 7)
  d(tip, 5, 1, 1, 2)
})

// What it grows out of: a boss of rock that stands out of the wall, cracked where the crystal has pushed
// through, and on it a stem that carries the open blades.
const boss = sprite(38, 30, ({ d }) => {
  for (let y = 0; y < 30; y++)
    for (let x = 0; x < 38; x++) {
      const [u, v] = [(x - 18.5) / 18, (y - 15) / 14]
      const far = u * u + v * v + 0.3 * drift(x * 0.22, y * 0.22, 12)
      if (far > 0.92) continue
      const lit = -u * 0.8 - v * 1.1 + 0.5 * drift(x * 0.3, y * 0.3, 5)
      d(far > 0.8 ? '#11172f' : lit > 0.75 ? '#605878' : lit > 0.1 ? '#3a3656' : '#262a4c', x, y, 1, 1)
    }
  for (const [x, y, w, h] of [
    [9, 13, 5, 1],
    [6, 12, 3, 1],
    [24, 15, 5, 1],
    [29, 16, 3, 1],
    [19, 22, 1, 4],
    [20, 25, 1, 3],
  ])
    d(ink, x, y, w, h)
  for (let n = 0; n < 9; n++)
    d(ink, 18.5 - Math.min(5, 8 - Math.abs(n - 4)), 11 + n, 2 * Math.min(5, 8 - Math.abs(n - 4)))
})
const stem = sprite(16, 13, ({ d }) => {
  for (let y = 0; y < 13; y++) {
    const half = R(7 - y * 0.32)
    d(ink, 8 - half - 1, y, 2 * half + 2)
    d(dark, 8 - half, y, 2 * half)
    d(mid, 8 - half, y, half)
    d(light, 8 - half, y, 2)
  }
})
// Out of a wall beside it, it is held by a spur that slants down into the rock.
const spur = sprite(18, 16, ({ d }) => {
  for (let y = 0; y < 16; y++) {
    const long = R(17 - y * 1.05)
    d(ink, 0, y, long + 1)
    d(dark, 0, y, long)
    d(mid, 0, y, Math.max(0, long - 5))
    d(light, Math.max(0, long - 2), y, 1)
  }
})

const kind = {
  layer: -4,
  start(it, w) {
    it.until = it.twitched = -9
    it.open = w.meets(it) ? 1 : 0
  },
  // Its own voice, whoever has it. The others go by.
  hear(it, w, { voice }) {
    if (voice === 'middle') it.until = w.time + stays
    else if (voice) it.twitched = w.time
  },
  box: (it) =>
    it.open > 0.6
      ? { left: it.x - 16, right: it.x + 16, top: it.y - 16, bottom: it.y - 12, ledge: true }
      : null,
  step(it, w, dt) {
    const out = w.meets(it) || w.time < it.until
    it.open = Math.max(0, Math.min(1, it.open + (out ? dt : -dt) / 0.18))
  },
  paint(it, b, w) {
    const { side, open } = it
    const foot = it.x + side * 16
    if (!side && !it.buried) boss(b.ctx, it.x, it.y + 9)
    if (open < 0.3) {
      const twitch = !w.reduced && w.time - it.twitched < 0.3 ? 1 : 0
      return void (it.buried || bud(b.ctx, side ? foot - side * 3 : it.x + twitch, it.y))
    }
    if (side) spur(b.ctx, foot - side * 9, it.y + 6, { flip: side > 0 })
    else stem(b.ctx, it.x, it.y + 4)
    // It opens out of the wall, or to both sides where it grows out of the wall behind.
    const wide = R(32 * open)
    const left = R(side > 0 ? it.x + 16 - wide : side < 0 ? it.x - 16 : it.x - wide / 2)
    b.ctx.save()
    b.ctx.beginPath()
    b.ctx.rect(left, it.y - 17, wide, 18)
    b.ctx.clip()
    blade(b.ctx, it.x, it.y)
    b.ctx.restore()
    emit(b.ctx, it.x, it.y - 10, 30, 0x4fb8c9, 0.35 * open)
  },
}

/**
 * Its square is the left one of the two it covers when it is open. She stands on the upper line of that row.
 * - `side` the wall it grows from: -1 on its left, 1 on its right, 0 the wall behind
 * - `buried` nothing is seen of it while it is shut, for there is rock before it
 * - `when` a signal with which it stays open
 * @param {{ side?: number, when?: string, buried?: boolean, [more: string]: any }} options
 */
export const leaf = ({ side = 0, when = 'heart', ...more } = {}) => ({
  kind,
  side,
  when,
  w: 32,
  h: 16,
  dx: 8,
  free: true,
  ...more,
})
