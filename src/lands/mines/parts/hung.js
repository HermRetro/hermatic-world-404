import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { brass, iron } from '../../kit/parts/rides/art.js'
import { at } from '../../kit/place.js'
import { listening, pushed } from './passing.js'

// What hangs in rows and is pushed by every sound that goes by, one after the other: Una's forty lamps, and
// the helmets of a shift that has gone home.
const R = Math.round

export function small(b, x, y, bright) {
  b.d(ink, x - 1, y, 3, 3)
  b.d(ink, x - 4, y + 2, 9, 11)
  b.d(brass.face, x - 3, y + 3, 7, 2)
  b.d(brass.light, x - 3, y + 3, 4, 1)
  b.d(bright ? '#fff3bb' : '#ffb45e', x - 2, y + 6, 5, 4)
  b.d(bright ? '#ffffff' : '#ffe2a0', x - 1, y + 7, 2, 3)
  b.d(brass.dark, x - 3, y + 11, 7, 1)
}

const [apart, down] = [17, 17]
const lamps = {
  ...listening,
  layer: -4,
  light: (it) => ({ x: it.x, y: it.y - it.h / 2, radius: 44 }),
  paint(it, b, w) {
    // Reduced motion: they brighten instead of swinging.
    const past = w.time - it.reached
    for (let n = 0; n < it.many; n++) {
      const y = it.y - it.h + n * down
      b.d(ink, it.x - 3, y - 4, 7, 4)
      b.d(iron.face, it.x - 2, y - 3, 5, 1)
      const u = it.x + R(pushed(it, w, 3 - n * 0.3))
      small(b, u, y, past > 0 && past < 0.5)
    }
    emit(b.ctx, it.x, it.y - it.h * 0.7, 52, 0xffcc87, 0.32)
    emit(b.ctx, it.x, it.y - it.h * 0.2, 46, 0xffcc87, 0.26)
  },
}

/** Lamps on hooks, `wide` in a row and `many` under each other. The square is under the first of them. */
export const hooks = (col, row, wide, many = 5) =>
  Array.from({ length: wide }, (_, n) =>
    at(col, row, {
      kind: lamps,
      id: `hooks-${col}-${n}`,
      many,
      w: 14,
      h: many * down,
      dx: n * apart,
      dy: 11,
      free: true,
    }),
  )

// Seen from the side, with a small dead lamp on its front.
function helmet(b, x, y, tone) {
  for (let n = 0; n < 7; n++) {
    const half = R(8 * Math.sqrt(1 - ((7 - n) / 8) ** 2))
    b.d(ink, x - half - 1, y + n, 2 * half + 3)
    b.d(tone[0], x - half, y + n, 2 * half + 1)
    b.d(tone[1], x - half, y + n, half)
  }
  b.d(ink, x - 11, y + 6, 23, 4)
  b.d(tone[1], x - 10, y + 7, 21, 1)
  b.d(tone[2], x - 6, y + 1, 4, 1)
  b.d(ink, x + 6, y + 1, 5, 5)
  b.d(iron.light, x + 7, y + 2, 2, 3)
}
const paints = [
  ['#5a3142', '#8a4650', '#c57351'],
  ['#3a3656', '#605878', '#a9a2c0'],
  ['#5c344a', '#a85c50', '#ed965b'],
]
const helmets = {
  ...listening,
  layer: 1,
  paint(it, b, w) {
    const u = R(pushed(it, w, 4))
    // Its foot is where its nail is, in the roof.
    const [x, y] = [R(it.x), R(it.y) - 2]
    for (let n = 0; n < it.h - 10; n++) b.d('#a9a2c0', x + R((u * n) / it.h), y + n, 1, 1)
    helmet(b, x + u, y + it.h - 10, paints[it.tone % 3])
  },
}
/**
 * One helmet on a cord from the roof, `long` pixels under it.
 * @param {{ long?: number, tone?: number, [more: string]: any }} options
 */
export const hanging = ({ long = 22, tone = 0, ...more } = {}) => ({
  kind: helmets,
  hang: true,
  tone,
  w: 20,
  h: long,
  ...more,
})
