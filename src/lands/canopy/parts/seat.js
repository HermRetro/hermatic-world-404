import { ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'

// Benches that stand on ground which moves: one at the tip of a bough, one on the back of the Hill. They weigh
// nothing and are in nobody's way; who sits there sits on the ground in front of them.
const R = Math.round

const [wood, light, dark] = ['#9f514b', '#d48a59', '#5b3044']
/** From behind: she looks over its back at the evening, or it at nobody. */
const bench = still(46, 26, (b, w, h) => {
  for (const u of [6, 37]) {
    b.d(ink, u - 1, 3, 5, h - 3)
    b.d(dark, u, 4, 3, h - 4)
    b.d(wood, u, 4, 1, h - 4)
  }
  for (const [v, tall] of [
    [3, 5],
    [10, 4],
    [16, 3],
  ]) {
    b.d(ink, 1, v - 1, w - 2, tall + 2)
    b.d(wood, 2, v, w - 4, tall)
    b.d(light, 2, v, w - 6, 1)
    b.d(peach, 3, v, 12, 1)
    b.d(dark, 2, v + tall - 1, w - 4, 1)
  }
  // Small birds have sat on it for years.
  for (const [u, long] of [
    [11, 3],
    [17, 5],
    [19, 2],
    [27, 4],
    [31, 2],
  ])
    b.d('#e9e2cf', u, 3, 2, long)
})

const kind = {
  layer: 2,
  // `under` would make it a load on the bough.
  step(it) {
    it.stands ??= it.land.things.find((one) => one.id === it.land.id + '/' + it.on)
  },
  paint(it, b, w) {
    const y = it.stands?.kind.floor(it.stands, it.x, w)
    if (y !== null && y !== undefined) bench(b.ctx, it.x, R(y) + 1)
    // It has slid down with the meadow and stands where that let go of it.
    else if (it.aside) bench(b.ctx, it.x + it.aside[0], it.y + it.aside[1] + 1)
  },
}

/** A bench on the thing with the name `on`, wherever that carries it. */
export const seat = ({ on, ...more }) => ({ kind, on, w: 46, h: 26, free: true, ...more })
