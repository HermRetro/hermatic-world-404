import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { broken } from '../tower/times.js'
import { glowing, shown } from '../parts/clock.js'
import { dial } from './dial.js'
import { ringers } from './ringers.js'
import { cornice, lamp, torn } from './storey.js'

// The top of the tower: eaves, the great dial seen from behind with its works, and below, as long as it is on
// its way, everything that was torn off with it.
const R = Math.round
const great = dial(34, true)
const [ink, iron, brass, light] = ['#2a2440', '#5a3142', '#a8664f', '#ffcc87']

export function chimes(it, b, w) {
  const [x, y] = [R(it.x) - it.w / 2, R(it.y) - it.h]
  const { t } = it.land.kept
  ringers(b, x, y, t, w.reduced)
  cornice(b, x, y, it.w)
  works(b, x + 17.5 * 16, y + 5.5 * 16, shown(it.land, w))
  glowing(b, it.land, w, x + 17.5 * 16, y + 5.5 * 16, 34, true)
  rod(b, x + 14 * 16 + 8, y)
  lamp(b, x + 11 * 16 + 8, y + 16, 26, t)
  if (t > broken.workshop && t < 35) torn(b, x, y + it.h, it.w, t, (35 - t) * 42)
}

function works(b, x, y, t) {
  for (const side of [-1, 1]) {
    b.d(ink, x + side * 38 - 2, y - 40, 4, 86)
    b.d(brass, x + side * 38 - 1, y - 40, 1, 86)
  }
  emit(b.ctx, x, y, 60, warm, 0.4)
  great(b, x, y, t)
  // Three wheels before the glass, turned by the hand.
  for (const [u, v, r, way] of [
    [-6, 9, 9, 1],
    [8, 15, 7, -1.3],
    [10, -6, 6, 1.6],
  ]) {
    b.disk(ink, x + u, y + v, r + 1)
    b.disk(brass, x + u, y + v, r)
    b.disk('#c9b698', x + u, y + v, r - 3)
    for (let n = 0; n < 6; n++) {
      const a = (n * Math.PI) / 3 + t * 0.4 * way
      const [c, s] = [Math.cos(a), Math.sin(a)]
      for (let i = 0; i < r + 2; i++) b.d(i > r - 1 ? ink : brass, x + u + c * i, y + v + s * i)
    }
    b.d(light, x + u - 1, y + v - 1, 2, 2)
  }
}

// Two squares of iron, which is what the lightning comes down to.
function rod(b, x, y) {
  b.d(ink, x - 2, y - 32, 4, 32)
  b.d(iron, x - 1, y - 32, 2, 32)
  b.d(light, x - 1, y - 32, 1, 30)
  b.disk(ink, x, y - 34, 4)
  b.disk(brass, x, y - 34, 3)
  b.d(light, x - 2, y - 36, 2, 1)
  b.d(ink, x - 6, y - 5, 12, 5)
  b.d(brass, x - 5, y - 4, 10, 3)
}

/** The rafter that sprang back: it still hangs from the roof beside the hole by its splintered end. */
export function bent(it, b) {
  const [x, y] = [R(it.x) - it.w / 2, R(it.y) - it.h]
  for (let i = 0; i < 46; i++) {
    const u = i / 45
    const v = y - 32 + R(34 * Math.min(1, u * 1.5) ** 1.6)
    b.d(ink, x - 13 + i, v - 1, 1, 9)
    b.d(iron, x - 13 + i, v, 1, 7)
    b.d(brass, x - 13 + i, v, 1, 3)
  }
  b.d(light, x + 1, y, it.w - 1, 1)
  b.d(light, x + it.w, y + 2, 2, 1)
  b.d(light, x + it.w, y + 5, 4, 1)
}
