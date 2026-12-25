import { ink } from '../../../art/brush.js'
import { along } from '../../kit/parts/rides/rails.js'

// What a root looks like from outside, and the door in it.

const R = Math.round
const skin = ['#a65d4a', '#7b4442', '#7b4442', '#54303f', '#54303f', '#35203a']

/** Whether a stretch of root lies in rock, where nobody sees it. */
export const buried = (w, x, y) => w.plane.filled(R(x), R(y) - 2, R(y) + 2)

/**
 * Paints a root along the line of a ride, wherever it lies bare on a wall: the `track` of a ride. Its middle
 * runs `middle` pixels over the line, and its first and last `bare` pixels are left to the mouths. `it.inner(x, y)` says where it is part of a larger one and not to be seen.
 */
export const bark =
  ({ middle, thick, bare = 0 }) =>
  (b, it, from, to, w) => {
    const { length } = it.line
    along(it.line, from, to, ({ x, y, tx, ty }, s) => {
      if (s < bare || s > length - bare || buried(w, x, y - middle) || it.inner?.(x, y)) return
      const wave = thick * (1 + 0.145 * Math.sin(s * 0.06) + 0.09 * Math.sin(s * 0.17))
      for (let n = -Math.ceil(wave); n <= wave; n++) {
        const v = (n + wave) / (2 * wave)
        const strand = Math.sin(s * 0.05 + n * 1.3) > 0.86
        const tone =
          v < 0.05 || v > 0.95 ? ink : v < 0.16 ? '#ffcc87' : strand ? '#35203a' : skin[R(v * 5)]
        // The light falls from above, however it runs.
        const up = tx < -0.2 ? -1 : 1
        b.d(tone, x - ty * n * up, y - middle + tx * n * up, 2, 2)
      }
    })
  }

/** The door itself: a pale lip round a dark hole, and the corners of an old mouth under it. */
export function lip(b, x, y, { cork = false, half = 15 } = {}) {
  const v = y - half - 1
  b.disk(ink, x, v, half + 2, half + 2)
  b.disk('#a65d4a', x, v, half + 1, half + 1)
  b.disk('#d08a5c', x, v - 1, half, half)
  b.disk('#ffcc87', x - 1, v - 2, half - 1, half - 1)
  b.disk('#7b4442', x, v, half - 3, half - 3)
  b.disk('#1a0f22', x, v + 1, half - 4, half - 4)
  for (const [u, n] of [[-half, 3], [half - 1, -2], [-half + 3, -5]]) b.d('#54303f', x + u, v + n, 3, 2) // prettier-ignore
  if (!cork) return
  b.disk(ink, x, v + 1, half - 4, half - 4)
  b.disk('#c57351', x, v + 1, half - 5, half - 5)
  b.disk('#d08a5c', x - 1, v, half - 7, half - 8)
  for (const [u, n] of [[-3, -2], [3, 2], [-1, 5]]) b.d('#7b4442', x + u, v + n, 2, 2) // prettier-ignore
}
