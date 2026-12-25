import { ink } from '../../../art/brush.js'
import { ride } from '../../kit/ride.js'
import { bark, lip } from './bark.js'

const R = Math.round
// How far the middle of a root lies over the line her feet take.
const middle = 14
// The root carries her at the same speed whether she pushes on or not. Unpushed, a ride goes at 0.6.
const pace = 320
const pushed = ({ trip, way }) => trip.will * way > 0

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
  track: bark({ middle, thick: 11, bare: 10 }),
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
