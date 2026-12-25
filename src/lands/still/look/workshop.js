import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { once } from '../../kit/behind/marks.js'
import { pointAt } from './dial.js'
import { onStairs } from './pictures.js'
import {
  block,
  brass,
  dark,
  face,
  gold,
  ink,
  light,
  linen,
  part,
  R,
  rim,
  stone,
  wood,
  worn,
} from './tones.js'

// The clockmaker's room. He was called to supper in the middle of a repair and has been meaning to come back: the lamp
// over his bench burns, the stool he pushed back has not quite fallen over, and the screwdriver is in the air.
const floor = 144
const bench = { x: 134, w: 82, h: 24 }

const still = once(384, 160, (b) => {
  const { d, disk, line } = b
  // The low chest on the left, all of small drawers. On its top there is room for one more thing.
  block(b, 34, floor - 16, 48, 15, wood, face, light)
  for (let n = 0; n < 8; n++) {
    const [u, v] = [36 + (n % 4) * 11, floor - 14 + (n >> 2) * 6]
    d(ink, u, v, 10, 5)
    d('#a05a4d', u + 1, v + 1, 8, 3)
    d(light, u + 4, v + 2, 2, 1)
  }
  // One stands open.
  d(ink, 57, floor - 9, 12, 7)
  d(face, 58, floor - 8, 10, 5)
  // The bench.
  const { x, w, h } = bench
  for (const u of [5, w - 11]) {
    block(b, x + u, floor - h + 5, 6, h - 5, dark, wood, wood)
  }
  d(ink, x + 11, floor - 8, w - 22, 4)
  d(dark, x + 11, floor - 7, w - 22, 2)
  block(b, x, floor - h, w, 5, wood, face, light)
  // On it a vice, a pot of brushes, and wheels laid out in the order in which they came out.
  d(ink, x + 3, floor - h - 9, 11, 9)
  d('#5e5470', x + 4, floor - h - 8, 9, 7)
  d(worn, x + 4, floor - h - 8, 9, 1)
  d(ink, x + 7, floor - h - 12, 3, 4)
  d(ink, x + 68, floor - h - 9, 9, 9)
  d(brass, x + 69, floor - h - 8, 7, 7)
  for (const u of [69, 72, 75]) d(u === 72 ? light : worn, x + u, floor - h - 14, 1, 6)
  for (const [n, r] of [5, 4, 3, 2].entries()) {
    disk(ink, x + 44 + n * 8 - n, floor - h - r, r)
    disk(gold, x + 44 + n * 8 - n, floor - h - r, r - 1)
    d(dark, x + 44 + n * 8 - n, floor - h - r, 1, 1)
  }
  // Under it two boxes of clocks nobody has come back for.
  for (const u of [22, 42]) {
    block(b, x + u, floor - 17 + 4, 17, 13, dark, wood, brass)
    disk(ink, x + u + 8, floor - 8, 4)
    disk(worn, x + u + 8, floor - 8, 3)
  }
  // A hand of the great dial leans at the wall, longer than the man who mends it.
  line(ink, 229, floor - 2, 250, 66, 5)
  line(brass, 230, floor - 2, 251, 66, 3)
  line(light, 230, floor - 4, 250, 68, 1)
  for (let v = 0; v < 12; v++) {
    const half = R(5 - Math.abs(v - 7) * 0.8)
    d(ink, 251 - half - 1, 58 + v, 2 * half + 3)
    d(brass, 251 - half, 58 + v, 2 * half + 1)
  }
  onStairs(b, 262, 26, 6)
  onStairs(b, 310, 72, 5)
  onStairs(b, 306, 20, 7)
  // The shelf over the bench.
  block(b, 130, 61, 72, 3, wood, face, light)
  for (const u of [136, 192]) d(ink, u, 65, 3, 6)
})

/** Where they stand, how much each goes wrong, and how large it is. */
const clocks = [
  [138, 0, 7],
  [156, 1, 5],
  [186, 2, 8],
]
const faceOf = ({ d, disk }, x, y, r, t) => {
  disk(ink, x, y, r)
  disk(linen, x, y, r - 1)
  const [c, s] = pointAt(t)
  for (let i = 0; i < r - 1; i++) d(ink, x + R(c * i), y + R(s * i))
}

/** Everything in the room that is not the Regulator. */
export function workroom(it, b, w) {
  const { d, line, disk } = b
  const [x, y] = [R(it.x) - it.w / 2, R(it.y) - it.h]
  const { t } = it.land.kept
  b.ctx.drawImage(still(), x, y)
  // On the shelf three clocks that do not agree, with a pendulum each.
  const calm = w.reduced ? 0 : 1
  for (const [u, n, r] of clocks) {
    const [cx, cy] = [x + u, y + 60 - r]
    d(ink, cx - r + 1, cy, 2 * r - 1, r)
    d(face, cx - r + 2, cy, 2 * r - 3, r)
    faceOf(b, cx, cy, r, t * (1 + n * 0.4) + n * 9)
    const sway = R(5 * Math.sin(t * (3.4 + n) + n) * calm)
    line(ink, cx, y + 65, cx + sway, y + 78 + n * 2, 1)
    disk(ink, cx + sway, y + 79 + n * 2, 3)
    disk(gold, cx + sway, y + 79 + n * 2, 2)
  }
  // The house of the cuckoo. It comes out at every long mark, and stays out for as long as she stands.
  const [hx, hy] = [x + 170, y + 40]
  for (let v = 0; v < 8; v++) d(ink, hx - 2 - v, hy - 8 + v, 5 + 2 * v)
  for (let v = 1; v < 8; v++) d(brass, hx - 1 - v, hy - 8 + v, 3 + 2 * v)
  block(b, hx - 7, hy, 15, 20, wood, face, light)
  const out = R(8 * part(((t % 5) + 5) % 5, 0, 0.3) * (1 - part(((t % 5) + 5) % 5, 1, 1.4)))
  d(ink, hx - 3, hy + 3, 7, 6)
  if (out) {
    d(ink, hx - 2 - out, hy + 5, out + 2, 1)
    d(ink, hx - out - 5, hy + 1, 7, 6)
    d('#7fa6b4', hx - out - 4, hy + 2, 5, 4)
    d(light, hx - out - 6, hy + 4, 2, 1)
  }
  faceOf(b, hx, hy + 14, 4, t * 12)
  stool(b, x, y, t)
  // What he was doing. The screwdriver goes round once and sticks in the floor.
  const u = part(t, -2.4, 0.9)
  const [sx, sy] = [x + 128 - R(10 * u), y + floor - 30 + R(24 * u * u - 26 * u * (1 - u))]
  const [c, s] = u < 1 ? [Math.cos(u * 9), Math.sin(u * 9)] : [0.2, -1]
  line(ink, sx, sy, sx + c * 7, sy + s * 7, 3)
  line(light, sx, sy, sx + c * 6, sy + s * 6, 1)
  line(face, sx - c * 4, sy - s * 4, sx, sy, 2)
  glass(b, x, y, t)
}

/** Pushed back in a hurry it stands on two of its legs, and at last it lies down. */
function stool({ line }, x, y, t) {
  const a = 0.5 + 1.07 * part(t, 0, 3.6) ** 2
  const [fx, fy] = [x + 121, y + floor - 1]
  /** @returns {[number, number]} */
  const at = (u, v) => [
    fx - R(u * Math.cos(a) + v * Math.sin(a)),
    fy - R(v * Math.cos(a) - u * Math.sin(a)),
  ]
  const wooden = (tone, grow) => {
    const bar = (from, to, thick) =>
      line(tone, ...at(from[0], from[1]), ...at(to[0], to[1]), thick + grow)
    bar([0, 0], [-2, 16], 2)
    bar([-13, 0], [-11, 16], 2)
    bar([-1, 7], [-12, 7], 1)
    bar([2, 17], [-15, 17], 3)
  }
  wooden(ink, 2)
  wooden(wood, 0)
}

/** The lamp on its arm, with a round glass before it, and what it shines on: a watch without its lid. */
function glass({ d, disk, line, ctx }, x, y, t) {
  const top = y + floor - bench.h
  line(ink, x + 160, top, x + 152, top - 16, 3)
  line(ink, x + 152, top - 16, x + 166, top - 25, 3)
  line(brass, x + 153, top - 16, x + 166, top - 24, 1)
  d(ink, x + 160, top - 28, 14, 8)
  d(gold, x + 161, top - 27, 12, 5)
  d(rim, x + 162, top - 22, 10, 2)
  disk(ink, x + 166, top - 4, 4)
  disk(light, x + 166, top - 4, 3)
  const beat = Math.floor(t * 2) % 2
  d(dark, x + 165 + beat, top - 5, 1, 2)
  d(stone, x + 170, top - 6, 2, 3)
  emit(ctx, x + 167, top - 16, 84, warm, 0.9)
}
