import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { load } from '../../kit/parts/loads/load.js'
import { belongs, untouched } from './belongs.js'

// Cardboard, with a face somebody drew on a slow day, and a loop of string.
const face = ({ d, disk, line }) => {
  for (let n = 0; n < 12; n++) {
    const a = (n / 12) * 2 * Math.PI
    const [u, v] = [Math.round(8 + 11 * Math.cos(a)), Math.round(9 + 11 * Math.sin(a))]
    line(ink, 8, 9, u, v, 4)
    line('#ed965b', 8, 9, u, v, 2)
  }
  disk(ink, 8, 9, 8)
  disk('#ffcc87', 8, 9, 7)
  disk('#fff3bb', 7, 8, 5)
  d(ink, 5, 7, 2, 2)
  d(ink, 10, 7, 2, 2)
  d(ink, 6, 12, 5, 1)
  d('#c57351', 4, 10, 2, 1)
  d('#c57351', 11, 10, 2, 1)
}

// The hook stays in the map even when the sun is having another life.
export const hook = {
  page: 'now',
  w: 18,
  h: 52,
  kind: {
    layer: -3,
    paint({ x, y }, b) {
      b.d(ink, x - 2, y - 50, 5, 50)
      b.d('#6d7ba4', x - 1, y - 50, 2, 50)
      b.d(ink, x - 8, y - 3, 17, 3)
      b.d('#8d9cc4', x - 7, y - 2, 15, 1)
      b.d('#fff3bb', x - 1, y - 51, 3, 3)
    },
  },
}

/** The sun of the weather map. It hangs on its nail until somebody takes it; `sun-gone` says that it is away. */
export function sun({ from, ...more }) {
  const it = belongs(
    { ...load({ name: 'sun', w: 16, h: 18, weight: 0.2, paint: face, ...more }), clears: 26 },
    { from },
  )
  const { kind } = it
  return {
    ...it,
    kind: {
      ...kind,
      step(one, w, dt) {
        const hangs = untouched(one, w)
        if (!hangs !== !!w.on(one.land, 'sun-gone')) w.set(one.land, 'sun-gone', !hangs)
        if (!hangs) kind.step(one, w, dt)
      },
      paint(one, b, w, t) {
        if (untouched(one, w)) b.line('#fff3bb', one.x - 4, one.y - 17, one.x, one.y - 24)
        kind.paint(one, b, w, t)
        emit(b.ctx, one.x, one.y - 9, 24, '#ffcc87', 0.4)
      },
    },
  }
}
