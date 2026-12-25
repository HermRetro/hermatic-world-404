import { ink, cream } from '../../../../../art/brush.js'
import { emit } from '../../../../../lighting/lights.js'
import { still } from '../../../paint/decor.js'
import { colorOf } from '../../../tunes.js'
import { prompts } from '../../../../words.js'

const R = Math.round
const S = Math.sin

const petal = ['#2b2550', '#584a86', '#8d78b8']

const stalk = still(24, 40, ({ d, line, disk }) => {
  line('#17332f', 11, 39, 12, 12, 4)
  line('#2f6b57', 12, 39, 13, 12, 2)
  d('#58a27a', 12, 14, 1, 24)
  for (const [x, y, way] of [
    [9, 32, -1],
    [15, 26, 1],
  ])
    for (let i = 0; i < 9; i++) {
      d('#17332f', x + way * i, y - R(i * 0.7) - 1, 2, 5 - R(i / 3))
      d(i < 5 ? '#2f6b57' : '#58a27a', x + way * i, y - R(i * 0.7), 1, 3 - R(i / 4))
    }
  disk('#17332f', 12, 38, 6, 2)
})

// A trumpet on a stalk. Shut it hangs its head, open it is a horn full of light.
function paint(it, b, w, t) {
  const { d, disk } = b
  const color = colorOf(it.call)
  const sway = w.reduced ? 0 : R(S(t * 1.3 + it.x))
  const nod = it.no > 0 ? R(S(it.no * 22) * 2) : 0
  stalk(b.ctx, it.x, it.y)
  const x = R(it.x) + 1 + sway + nod
  const y = R(it.y) - 28
  const tall = 13 + R(4 * it.open)
  for (let v = 0; v < tall; v++) {
    const u = v / tall
    const shut = 4 * S(Math.PI * (0.2 + 0.72 * u))
    const wide = 2 + 11 * u ** 2.2
    const half = R(shut + (wide - shut) * it.open)
    d(ink, x - half - 1, y - v, 2 * half + 3)
    d(petal[0], x - half, y - v, 2 * half + 1)
    d(petal[1], x - half, y - v, half + 1)
    d(petal[2], x - half + 1, y - v, Math.max(1, R(half * 0.5)))
    if (it.open < 1) d(color, x, y - v, 1)
  }
  const top = y - tall
  if (it.open < 0.4) {
    d(ink, x - 1, top - 2, 3, 3)
    d(color, x, top - 1, 1, 2)
    return
  }
  // The rim is an oval one looks into, with five petals that curl over it.
  const half = R(3 + 11 * it.open)
  for (const [n, long] of [
    [-1, 8],
    [1, 8],
    [-0.55, 10],
    [0.55, 10],
    [0, 7],
  ]) {
    const u = x + R(n * half)
    const drop = R(long * it.open)
    d(ink, u - 5, top, 11, drop)
    d(ink, u - 3, top + drop, 7, 1)
    d(n > 0 ? petal[2] : color, u - 4, top, 9, drop - 1)
    d(color, u - 4, top, 7, drop - 3)
    d(petal[1], u - 2, top + drop - 1, 5, 1)
    d(petal[1], u, top + 2, 1, drop - 4)
  }
  disk(ink, x, top - 1, half + 1, 3)
  disk(cream, x, top - 1, half, 2)
  disk(color, x, top, half - 2, 1)
  d(petal[1], x, top - 7, 1, 7)
  d(cream, x - 1, top - 8, 3, 3)
  emit(b.ctx, x, top - 2, 44 * it.open, color, 0.8 * it.open)
}

export const flower = { w: 22, h: 44, says: prompts.touch, paint }
