import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { lamp, wood } from '../look/colours.js'

// The bench, from behind and a little from above, as one comes upon it: two planks to lean on, a seat, and
// four legs that are thicker at the foot than a bench's need to be.
export const [wide, seat, back] = [48, 16, 15]
const R = Math.round
const S = Math.sin

const body = (mirrored) =>
  still(wide + 4, seat + back + 4, (b, w, h) => {
    const flip = (x, long) => (mirrored ? w - x - long : x)
    const d = (tone, x, y, long, high = 1) => b.d(tone, flip(x, long), y, long, high)
    const top = h - seat
    // Posts of the back.
    for (const x of [6, w - 10]) {
      d(ink, x - 1, 2, 6, top + 3)
      d(wood[1], x, 3, 4, top + 2)
      d(wood[2], x, 3, 1, top + 2)
    }
    for (const [y, light] of [
      [3, 4],
      [10, 3],
    ]) {
      d(ink, 1, y - 1, w - 2, 7)
      d(wood[2], 2, y, w - 4, 5)
      d(wood[light], 2, y, w - 4, 1)
      for (let n = 0; n < 7; n++)
        d(wood[1], R(5 + b.rnd() * (w - 16)), y + 2 + (n % 2) * 2, R(3 + b.rnd() * 5), 1)
      for (const x of [7, w - 8]) d(ink, x, y + 2, 1, 1)
    }
    // The seat. On its left end eight rings, where cups have stood.
    d(ink, 0, top - 1, w, 6)
    d(wood[3], 1, top, w - 2, 4)
    d(wood[4], 1, top, w - 2, 1)
    d(wood[2], 1, top + 3, w - 2, 1)
    for (let n = 0; n < 4; n++) d(wood[2], 5 + n * 3, top + 1 + (n % 2), 2, 1)
    // Somebody has always sat at this end, and it still looks warm.
    d(lamp[2], w - 5, top, 2, 1)
    d(lamp[1], w - 7, top + 1, 2, 1)
  })
const bodies = [body(false), body(true)]

/**
 * `gait` counts the pixels it has walked, `raised` holds one leg up, `hop` 0 to 1 draws all four in, `lies`
 * turns it on its back.
 */
export function drawBench(
  b,
  x,
  y,
  { gait = null, raised = false, hop = 0, mirrored = false, way = -1, bob = 0 },
) {
  const top = y - seat - bob
  for (const [n, u] of [-20, -14, 12, 18].entries()) {
    const far = n % 2
    let [lift, reach] = [0, 0]
    if (hop) [lift, reach] = [5, u < 0 ? -2 : 2]
    else if (gait !== null) {
      const phase = gait * 0.19 + [0, 3.1, 3.1, 0][n]
      lift = Math.max(0, R(3.4 * S(phase)))
      reach = R(3 * Math.cos(phase)) * way * -1
    } else if (raised && n === (way < 0 ? 0 : 3)) [lift, reach] = [5, way * 3]
    const [left, foot] = [x + u, y - lift]
    b.d(ink, left - 1, top + 3, 5, 7)
    b.d(far ? wood[0] : wood[1], left, top + 3, 3, 6)
    b.d(ink, left + reach - 1, top + 9, 5, foot - top - 8)
    b.d(far ? wood[0] : wood[1], left + reach, top + 9, 3, foot - top - 9)
    if (!far) b.d(wood[2], left + reach, top + 9, 1, foot - top - 9)
    b.d(ink, left + reach - 1, foot - 2, 6, 3)
  }
  bodies[mirrored ? 1 : 0](b.ctx, x, y + 1 - bob)
}

let fallen = null
/** On its back in the grass. One of its feet still moves a little, as if that helped. */
export function drawFallen(b, x, y, w) {
  fallen ??= still(wide + 4, 34, ({ d }, wd, h) => {
    // Where one leans, now below; the seat upright behind it; and four legs in the air.
    for (const [n, u] of [5, 11, 37, 43].entries()) {
      d(ink, u - 1, 1, 5, 15)
      d(n % 2 ? wood[0] : wood[1], u, 2, 3, 14)
      d(ink, u - 1, 0, 6, 4)
      if (!(n % 2)) d(wood[2], u, 3, 1, 12)
    }
    d(ink, 1, 13, wd - 2, 8)
    d(wood[2], 2, 14, wd - 4, 6)
    d(wood[3], 2, 14, wd - 4, 2)
    for (let n = 0; n < 6; n++) d(wood[1], 5 + n * 8, 17 + (n % 2), 5, 1)
    d(ink, 0, 21, wd, h - 23)
    d(wood[2], 1, 22, wd - 2, 4)
    d(wood[4], 1, 22, wd - 2, 1)
    d(wood[1], 1, 28, wd - 2, 3)
    d(wood[3], 1, 28, wd - 2, 1)
  })
  fallen(b.ctx, x, y + 2)
  const kicks = !w.reduced && w.time % 3.4 < 0.5 ? R(1.5 + 1.5 * S(w.time * 22)) : 0
  if (!kicks) return
  b.d(ink, x - 21 + kicks, y - 33, 6, 5)
  b.d(wood[1], x - 20 + kicks, y - 32, 3, 4)
}
