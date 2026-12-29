import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { sprite } from '../../kit/parts/rides/art.js'
import * as holds from '../look/holds.js'

// A crystal that grows in the wall like a closed book. The voice of the middle stones opens it: two flat
// blades, solid from above, that she can jump up through. Four seconds later it folds and lets her down.
const [dark, mid, light, tip] = ['#17415c', '#2f7f97', '#4fb8c9', '#d8fbff']
const stays = 4
const R = Math.round

const bladeOf = (w) =>
  sprite(w, 16, ({ d }) => {
    for (let n = 0; n < 9; n++) {
      const inset = n < 5 ? 0 : (n - 4) * 3
      d(ink, inset, n, w - 2 * inset, 1)
      if (n && n < 8) d(n < 4 ? mid : dark, inset + 1, n, w - 2 - 2 * inset, 1)
    }
    d(tip, 0, 0, w, 1)
    d(light, 1, 1, w / 2 - 2, 2)
    d(light, w / 2 + 2, 1, w / 2 - 7, 1)
    d(ink, w / 2 - 1, 1, 2, 7)
  })
const blades = { 32: bladeOf(32), 48: bladeOf(48) }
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

// On the stem lie the open blades. What it grows out of is drawn in look/holds.js.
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
      ? { left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - 16, bottom: it.y - 12, ledge: true }
      : null,
  step(it, w, dt) {
    const out = w.meets(it) || w.time < it.until
    it.open = Math.max(0, Math.min(1, it.open + (out ? dt : -dt) / 0.18))
  },
  paint(it, b, w) {
    const { side, open } = it
    const half = it.w / 2
    const foot = it.x + side * half
    if (it.post) holds.post(b.ctx, foot + side * 6, it.y + 11)
    else if (side && !it.buried) holds.side(b.ctx, foot + side * 13, it.y + 15, { flip: side > 0 })
    else if (it.hangs) holds.above(b.ctx, it.x, it.y - 2, it.hangs)
    else if (!side) holds.wall(b.ctx, it.x, it.y + 26)
    if (open < 0.3) {
      const twitch = !w.reduced && w.time - it.twitched < 0.3 ? 1 : 0
      return void (it.buried || bud(b.ctx, side ? foot - side * 3 : it.x + twitch, it.y))
    }
    if (side) spur(b.ctx, foot - side * 9, it.y + 6, { flip: side > 0 })
    else stem(b.ctx, it.x, it.y + 4)
    // It opens out of the wall, or to both sides where it grows out of the wall behind.
    const wide = R(it.w * open)
    const left = R(side > 0 ? it.x + half - wide : side < 0 ? it.x - half : it.x - wide / 2)
    b.ctx.save()
    b.ctx.beginPath()
    b.ctx.rect(left, it.y - 17, wide, 18)
    b.ctx.clip()
    blades[it.w](b.ctx, it.x, it.y)
    b.ctx.restore()
    // The rim goes dark from the ends inwards, then the two blades fold.
    const remaining = it.until - w.time
    if (open === 1 && !w.meets(it) && remaining < 1.25) {
      const edge = Math.min(half, R(half * (1 - remaining/1.25)))
      b.d(dark, left, it.y-16, edge, 2)
      b.d(dark, left+wide-edge, it.y-16, edge, 2)
      b.d(tip, left+edge, it.y-16, 1, 3)
      b.d(tip, left+wide-edge-1, it.y-16, 1, 3)
    }
    emit(b.ctx, it.x, it.y - 10, 30, 0x4fb8c9, 0.35 * open)
  },
}

/**
 * Its square is the left one of the two it covers when it is open, the middle one of three. She stands on the upper line of that row.
 * - `wide` two squares or three
 * - `side` the wall it grows from: -1 on its left, 1 on its right, 0 the wall behind
 * - `post` it grows round a post on that side, `hangs` on roots that many pixels long from above
 * - `buried` nothing is seen of it while it is shut, for there is rock before it
 * - `when` a signal with which it stays open
 * @param {{ side?: number, wide?: 2 | 3, when?: string, buried?: boolean, post?: boolean,
 *   hangs?: number, [more: string]: any }} options
 */
export const leaf = ({ side = 0, wide = 2, when = 'heart', ...more } = {}) => ({
  kind,
  side,
  when,
  w: 16 * wide,
  h: 16,
  dx: wide === 2 ? 8 : 0,
  free: true,
  ...more,
})
