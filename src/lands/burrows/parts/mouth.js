import { ink } from '../../../art/brush.js'
import { ride } from '../../kit/ride.js'
import { along } from '../../kit/parts/rides/rails.js'

const R = Math.round
// How far the middle of a root lies over the line her feet take.
const middle = 14
const thick = 11
// The root carries her at the same speed whether she pushes on or not. Unpushed, a ride goes at 0.6.
const pace = 320
const pushed = ({ trip, way }) => trip.will * way > 0

const skin = ['#a65d4a', '#7b4442', '#7b4442', '#54303f', '#54303f', '#35203a']

/** Whether a stretch of root lies bare on a wall, or in rock where nobody sees it. */
const buried = (w, x, y) => w.plane.filled(R(x), R(y) - 2, R(y) + 2)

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

/**
 * A root she can crawl through, with a mouth at either end. It is always there and at both ends, what goes in
 * comes out at the other, and on the way she is a bump that runs along it.
 *
 * - `to` as for every ride: squares from here, the last one is the other mouth
 * - `when` until then its far end is corked; `corked` which end shows the cork: 0 or 1
 */
export const mouth = ride({
  w: 28,
  h: 30,
  word: 'Crawl in',
  call: 'Crawl in',
  stance: 'climb',
  rooted: true,
  hidden: true,
  clings: true,
  bore: null,
  pull: 0,
  run: 'rustle',
  stride: 60,
  pace: (it) => pace / it.fast / (pushed(it) ? 1 : 0.6),
  depart: (it, w) => w.call('pop', it.x, it.y - middle, it),
  arrive: (it, w) => w.call('pop', it.x, it.y - middle, it),
  track(b, it, from, to, w) {
    const { length } = it.line
    along(it.line, from, to, ({ x, y, tx, ty }, s) => {
      if (s < 10 || s > length - 10 || buried(w, x, y - middle)) return
      const wave = thick + 1.6 * Math.sin(s * 0.06) + Math.sin(s * 0.17)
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
  },
  paint(it, b, w) {
    if (!it.trip || w.reduced) return
    const [x, y] = [R(it.x), R(it.y) - middle]
    b.disk(ink, x, y, 18, 16)
    b.disk('#7b4442', x, y, 16, 14)
    b.disk('#a65d4a', x - 1, y - 3, 13, 9)
    b.disk('#ffcc87', x - 2, y - 9, 8, 2)
    // Whoever is in there wears headphones.
    for (const u of [-17, 11]) {
      b.d(ink, x + u - 1, y - 6, 8, 12)
      b.d('#d08a5c', x + u, y - 5, 6, 10)
    }
  },
  post(b, end, it, w) {
    lip(b, end.x, end.y, { cork: it.corked === end.which && !w.meets(it) })
  },
})
