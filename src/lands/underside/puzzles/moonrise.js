import { at } from '../../kit/place.js'
import { stone } from '../../kit/parts/loads/stone.js'
import { ballast } from '../parts/ballast.js'
import { captive } from '../parts/captive.js'

// Raising the moon. It is a bucket on a chain, and what goes down in the basket on the other end brings it up. A
// stone weighs two and she one; but a stone that was fetched by somebody turned over is a turned stone.
const [left, top] = [1200, 2564]
export const stones = ['stone-1', 'stone-2']

/** In water that has its bottom in the middle a stone lies on neither side. It takes the side of whoever lifts it. */
function sunken(one) {
  const { box, use } = one.kind
  const wet = (it, w) => w.levelAt(it.x, it.y - it.h / 2) !== null
  const kind = {
    ...one.kind,
    // One of them lies right under the hatch. Whoever comes down there is not held up by it.
    box: (it, w) => (wet(it, w) ? null : box(it, w)),
    use(it, w) {
      if (!w.carried && wet(it, w)) w.turn(it, !!w.hero.turned)
      return use(it, w)
    },
  }
  return { ...one, kind }
}

export const moonrise = [
  // On the middle line of the lake, in the row of lost things.
  [103, 110].map((col, n) => at(col, 27, sunken(stone({ id: stones[n], free: true })))),
  ballast({ names: stones, x: left + 85 * 16, y: top + 16 * 16 }),
  captive({ sets: 'moon', x: left + 69 * 16, y: top + 15 * 16 }),
]
